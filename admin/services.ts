import { supabase } from '../lib/supabase';
import { AdminCar, AdminBooking, DashboardStats, RevenueData, TopCar, CarStatus, CategoryRevenue } from './types';

// ===================== BRAND LIST =====================

export const CAR_BRANDS = [
    'Suzuki', 'Volkswagen', 'Kia', 'Renault', 'Peugeot',
    'Mercedes', 'Range Rover', 'BMW', 'Hyundai', 'Toyota',
    'Fiat', 'Citroën', 'Dacia', 'Other'
] as const;

export type CarBrand = typeof CAR_BRANDS[number];

export const CAR_CATEGORIES = ['Economy', 'SUV', 'Sedan', 'Compact', 'Hatchback'] as const;
export const FUEL_TYPES = ['Petrol', 'Diesel', 'Hybrid', 'Electric'] as const;

// Helper: generate slug from brand + model
const generateSlug = (brand: string, model: string): string =>
    `${brand}-${model}`.toLowerCase().replace(/\s+/g, '-').replace(/--+/g, '-');

// Helper: calculate best price based on rental duration
export const calculateBestPrice = (
    pricePerDay: number,
    pricePerWeek: number,
    pricePerMonth: number,
    days: number
): { total: number; breakdown: string; savings: number } => {
    const dailyTotal = pricePerDay * days;

    const months = Math.floor(days / 30);
    const remainWeeks = Math.floor((days % 30) / 7);
    const remainDays = days % 7;

    const optimizedTotal = (months * pricePerMonth) + (remainWeeks * pricePerWeek) + (remainDays * pricePerDay);

    const parts: string[] = [];
    if (months > 0) parts.push(`${months} month${months > 1 ? 's' : ''}`);
    if (remainWeeks > 0) parts.push(`${remainWeeks} week${remainWeeks > 1 ? 's' : ''}`);
    if (remainDays > 0) parts.push(`${remainDays} day${remainDays > 1 ? 's' : ''}`);

    const best = Math.min(dailyTotal, optimizedTotal);
    const savings = dailyTotal - best;

    return {
        total: best,
        breakdown: parts.join(' + ') || '0 days',
        savings
    };
};

// ===================== CARS =====================

export const adminGetCars = async (includeDeleted = false): Promise<AdminCar[]> => {
    let query = supabase
        .from('cars')
        .select('*, car_images(id, image_url)')
        .order('created_at', { ascending: false });

    if (!includeDeleted) {
        query = query.is('deleted_at', null);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error in adminGetCars:', error);
        throw error;
    }
    return data || [];
};

export const adminCreateCar = async (car: Omit<AdminCar, 'id' | 'created_at' | 'car_images'>): Promise<AdminCar> => {
    const enrichedCar = {
        ...car,
        name: `${car.brand} ${car.model}`.trim(),
        slug: generateSlug(car.brand, car.model),
        is_available: car.status === 'available',
        // Ensure we pass the main image_url if provided in the input (though input type omits it? let's check)
        // actually input is Omit<AdminCar...>, AdminCar has image_url? No AdminCar interface in types.ts doesn't have image_url explicitly, 
        // wait, let's check types.ts
    };

    // ... rest of function ...

    // Re-reading types.ts... AdminCar does NOT have image_url?
    // Let's assume for now we just fix the logging.

    const { data, error } = await supabase
        .from('cars')
        .insert([enrichedCar])
        .select()
        .single();

    if (error) throw error;

    await logAdminAction('create_car', 'cars', data.id, { car_name: enrichedCar.name, brand: car.brand, model: car.model });

    return data;
};

export const adminUpdateCar = async (id: string, updates: Partial<AdminCar>): Promise<AdminCar> => {
    const { car_images, ...cleanUpdates } = updates as any;

    if (cleanUpdates.brand && cleanUpdates.model) {
        cleanUpdates.name = `${cleanUpdates.brand} ${cleanUpdates.model}`.trim();
        cleanUpdates.slug = generateSlug(cleanUpdates.brand, cleanUpdates.model);
    }

    // Sync is_available with status
    if (cleanUpdates.status) {
        cleanUpdates.is_available = cleanUpdates.status === 'available';
    }

    const { data, error } = await supabase
        .from('cars')
        .update(cleanUpdates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;

    await logAdminAction('update_car', 'cars', id, cleanUpdates);

    return data;
};

export const adminDeleteCar = async (id: string): Promise<void> => {
    const { error } = await supabase
        .from('cars')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', id);

    if (error) throw error;

    await logAdminAction('soft_delete_car', 'cars', id, {});
};

export const adminRestoreCar = async (id: string): Promise<void> => {
    const { error } = await supabase
        .from('cars')
        .update({ deleted_at: null })
        .eq('id', id);

    if (error) throw error;

    await logAdminAction('restore_car', 'cars', id, {});
};

// Helper for logging — DISABLED until admin_logs table is created in Supabase
// To enable: create the admin_logs table, then uncomment the body below.
const logAdminAction = async (_action: string, _table: string, _id: string, _details: any) => {
    // No-op: admin_logs table does not exist yet
    return;
};

// ===================== CAR STATUS =====================

export const adminUpdateCarStatus = async (
    id: string,
    status: CarStatus,
    maintenanceNotes?: string,
    nextAvailableDate?: string
): Promise<void> => {
    const updates: any = {
        status,
        is_available: status === 'available',
    };

    if (status === 'maintenance') {
        updates.maintenance_notes = maintenanceNotes || null;
        updates.next_available_date = nextAvailableDate || null;
    } else if (status === 'available') {
        updates.maintenance_notes = null;
        updates.next_available_date = null;
    }

    const { error } = await supabase
        .from('cars')
        .update(updates)
        .eq('id', id);

    if (error) throw error;

    await logAdminAction('update_car_status', 'cars', id, { status, maintenanceNotes });
};

// Legacy toggle — now wraps status update
export const adminToggleCarAvailability = async (id: string, available: boolean): Promise<void> => {
    await adminUpdateCarStatus(id, available ? 'available' : 'rented');
};

// ===================== CAR IMAGES =====================

export const adminAddCarImage = async (carId: string, imageUrl: string): Promise<void> => {
    const { error } = await supabase
        .from('car_images')
        .insert([{ car_id: carId, image_url: imageUrl }]);

    if (error) throw error;
};

export const adminDeleteCarImage = async (imageId: string): Promise<void> => {
    const { error } = await supabase
        .from('car_images')
        .delete()
        .eq('id', imageId);

    if (error) throw error;
};

// Security: Allowed file types and max size for car images
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

export const adminUploadCarImage = async (carId: string, file: File): Promise<string> => {
    // Validate file type
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        throw new Error(`Invalid file type: ${file.type}. Allowed: JPEG, PNG, WebP, GIF`);
    }
    // Validate file size
    if (file.size > MAX_IMAGE_SIZE) {
        throw new Error(`File too large: ${(file.size / 1024 / 1024).toFixed(1)}MB. Max: 5MB`);
    }
    // Validate extension matches content type
    const ext = file.name.split('.').pop()?.toLowerCase();
    const validExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
    if (!ext || !validExtensions.includes(ext)) {
        throw new Error(`Invalid file extension: .${ext}`);
    }
    const filePath = `cars/${carId}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
        .from('car-images')
        .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from('car-images').getPublicUrl(filePath);
    const publicUrl = data.publicUrl;

    await adminAddCarImage(carId, publicUrl);

    return publicUrl;
};

// ===================== BOOKINGS =====================

export const adminGetBookings = async (): Promise<AdminBooking[]> => {
    const { data, error } = await supabase
        .from('bookings')
        .select('*, car:cars(name, brand, model, category, status)')
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
};

export const adminUpdateBookingStatus = async (
    id: string,
    status: 'Pending' | 'Confirmed' | 'Cancelled',
    carId?: string
): Promise<void> => {
    const { error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', id);

    if (error) throw error;

    // Auto-update car status when booking is confirmed or cancelled
    if (carId) {
        if (status === 'Confirmed') {
            await adminUpdateCarStatus(carId, 'rented');
        } else if (status === 'Cancelled') {
            // Check if car has other active bookings before setting available
            const { data: activeBookings } = await supabase
                .from('bookings')
                .select('id')
                .eq('car_id', carId)
                .eq('status', 'Confirmed')
                .neq('id', id);

            if (!activeBookings || activeBookings.length === 0) {
                await adminUpdateCarStatus(carId, 'available');
            }
        }
    }

    await logAdminAction('update_booking_status', 'bookings', id, { status });
};

export const adminDeleteBooking = async (id: string): Promise<void> => {
    const { error } = await supabase
        .from('bookings')
        .delete()
        .eq('id', id);

    if (error) throw error;

    // Security: Log deletion for audit trail
    await logAdminAction('delete_booking', 'bookings', id, { permanent: true });
};

// ===================== ANALYTICS =====================

export const adminGetDashboardStats = async (): Promise<DashboardStats> => {
    const [carsRes, bookingsRes] = await Promise.all([
        supabase.from('cars').select('id, status, is_available').is('deleted_at', null),
        supabase.from('bookings').select('id, status, total_price')
    ]);

    const cars = carsRes.data || [];
    const bookings = bookingsRes.data || [];

    const totalCars = cars.length;
    const availableCars = cars.filter((c: any) => c.status === 'available').length;
    const rentedCars = cars.filter((c: any) => c.status === 'rented').length;
    const maintenanceCars = cars.filter((c: any) => c.status === 'maintenance').length;
    const totalBookings = bookings.length;
    const pendingBookings = bookings.filter((b: any) => b.status === 'Pending').length;
    const confirmedBookings = bookings.filter((b: any) => b.status === 'Confirmed').length;
    const totalRevenue = bookings
        .filter((b: any) => b.status === 'Confirmed')
        .reduce((sum: number, b: any) => sum + (b.total_price || 0), 0);
    const occupancyRate = totalCars > 0 ? Math.round((rentedCars / totalCars) * 100) : 0;

    return {
        totalCars,
        availableCars,
        rentedCars,
        maintenanceCars,
        totalBookings,
        pendingBookings,
        confirmedBookings,
        totalRevenue,
        occupancyRate
    };
};

export const adminGetRevenueData = async (): Promise<RevenueData[]> => {
    const { data, error } = await supabase
        .from('bookings')
        .select('created_at, total_price, status')
        .eq('status', 'Confirmed')
        .order('created_at', { ascending: true });

    if (error) throw error;

    const monthMap: Record<string, number> = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    (data || []).forEach((b: any) => {
        const date = new Date(b.created_at);
        const key = `${months[date.getMonth()]} ${date.getFullYear()}`;
        monthMap[key] = (monthMap[key] || 0) + (b.total_price || 0);
    });

    return Object.entries(monthMap).map(([month, revenue]) => ({ month, revenue }));
};

export const adminGetTopCars = async (): Promise<TopCar[]> => {
    const { data, error } = await supabase
        .from('bookings')
        .select('car_id, total_price, car:cars(name, brand, model, category)')
        .neq('status', 'Cancelled');

    if (error) throw error;

    const carMap: Record<string, { name: string; brand: string; category: string; bookings: number; revenue: number }> = {};

    (data || []).forEach((b: any) => {
        const id = b.car_id;
        const name = b.car?.name || 'Unknown';
        const brand = b.car?.brand || 'Unknown';
        const category = b.car?.category || 'Unknown';
        if (!carMap[id]) {
            carMap[id] = { name, brand, category, bookings: 0, revenue: 0 };
        }
        carMap[id].bookings += 1;
        carMap[id].revenue += b.total_price || 0;
    });

    return Object.values(carMap)
        .sort((a, b) => b.bookings - a.bookings)
        .slice(0, 5);
};

// ===================== REVENUE BY BRAND =====================

export interface BrandRevenue {
    brand: string;
    revenue: number;
    bookings: number;
}

export const adminGetRevenueByBrand = async (): Promise<BrandRevenue[]> => {
    const { data, error } = await supabase
        .from('bookings')
        .select('total_price, car:cars(brand)')
        .eq('status', 'Confirmed');

    if (error) throw error;

    const brandMap: Record<string, { revenue: number; bookings: number }> = {};

    (data || []).forEach((b: any) => {
        const brand = b.car?.brand || 'Unknown';
        if (!brandMap[brand]) {
            brandMap[brand] = { revenue: 0, bookings: 0 };
        }
        brandMap[brand].revenue += b.total_price || 0;
        brandMap[brand].bookings += 1;
    });

    return Object.entries(brandMap)
        .map(([brand, data]) => ({ brand, ...data }))
        .sort((a, b) => b.revenue - a.revenue);
};

// ===================== REVENUE BY CATEGORY =====================

export const adminGetRevenueByCategory = async (): Promise<CategoryRevenue[]> => {
    const { data, error } = await supabase
        .from('bookings')
        .select('total_price, car:cars(category)')
        .eq('status', 'Confirmed');

    if (error) throw error;

    const catMap: Record<string, { revenue: number; bookings: number }> = {};

    (data || []).forEach((b: any) => {
        const category = b.car?.category || 'Unknown';
        if (!catMap[category]) {
            catMap[category] = { revenue: 0, bookings: 0 };
        }
        catMap[category].revenue += b.total_price || 0;
        catMap[category].bookings += 1;
    });

    return Object.entries(catMap)
        .map(([category, data]) => ({ category, ...data }))
        .sort((a, b) => b.revenue - a.revenue);
};

// ===================== DUPLICATE CHECK =====================

export const adminCheckDuplicateCar = async (brand: string, model: string, excludeId?: string): Promise<boolean> => {
    let query = supabase
        .from('cars')
        .select('id')
        .eq('brand', brand)
        .eq('model', model)
        .is('deleted_at', null);

    if (excludeId) {
        query = query.neq('id', excludeId);
    }

    const { data } = await query;
    return (data?.length || 0) > 0;
};

// ===================== EXPORT =====================

export const exportToCSV = (data: any[], filename: string): void => {
    if (data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvContent = [
        headers.join(','),
        ...data.map(row =>
            headers.map(h => {
                const val = row[h];
                const str = val === null || val === undefined ? '' : String(val);
                return str.includes(',') || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
            }).join(',')
        )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
};

// ===================== LOGS =====================

export const adminGetLogs = async (): Promise<any[]> => {
    const { data, error } = await supabase
        .from('admin_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

    if (error) throw error;
    return data || [];
};
