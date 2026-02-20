// Admin-specific types matching Supabase DB schema

export type UserRole = 'super_admin' | 'admin' | 'manager' | 'viewer';

export type CarStatus = 'available' | 'rented' | 'maintenance';
export type CarCategory = 'Economy' | 'SUV' | 'Sedan' | 'Compact' | 'Hatchback';
export type FuelType = 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric';
export type Transmission = 'Manual' | 'Automatic';

export interface AdminUser {
    id: string;
    email: string;
    role: UserRole;
}

export interface AdminCar {
    id: string;
    name: string; // computed: brand + ' ' + model
    brand: string;
    model: string;
    slug: string;
    category: CarCategory;
    // Status
    status: CarStatus;
    next_available_date?: string | null;
    maintenance_notes?: string | null;
    // Pricing
    price_per_day: number;
    price_per_week: number;
    price_per_month: number;
    deposit_amount?: number;
    quantity: number; // Added for fleet management
    // Specs
    transmission: Transmission;
    fuel_type: FuelType;
    seats: number;
    doors: number;
    luggage_capacity: number;
    year: number;
    air_conditioning: boolean;
    description: string;
    // Legacy (kept for backward compat, derived from status)
    is_available: boolean;
    created_at?: string;
    deleted_at?: string | null;
    image_url?: string; // Main image fallback
    car_images?: CarImage[];
}

export interface CarImage {
    id: string;
    car_id: string;
    image_url: string;
    created_at?: string;
}

export interface AdminBooking {
    id: string;
    car_id: string;
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    start_date: string;
    end_date: string;
    total_price: number;
    status: 'Pending' | 'Confirmed' | 'Cancelled';
    created_at: string;
    contract_url?: string | null;
    deleted_at?: string | null;
    // Color variant
    selected_color?: string | null;
    selected_color_hex?: string | null;
    // Joined data
    car?: AdminCar;
}

export interface AdminLog {
    id: string;
    admin_id: string;
    action: string;
    target_table: string;
    target_id?: string;
    details?: any;
    created_at: string;
    admin_email?: string;
}

export interface DashboardStats {
    totalCars: number;
    availableCars: number;
    rentedCars: number;
    maintenanceCars: number;
    totalBookings: number;
    pendingBookings: number;
    confirmedBookings: number;
    totalRevenue: number;
    occupancyRate: number;
}

export interface RevenueData {
    month: string;
    revenue: number;
}

export interface TopCar {
    name: string;
    brand: string;
    category: string;
    bookings: number;
    revenue: number;
}

export interface CategoryRevenue {
    category: string;
    revenue: number;
    bookings: number;
}

export type AdminPage = 'dashboard' | 'cars' | 'bookings' | 'analytics' | 'logs';
