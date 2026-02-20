
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Car, Booking } from '../types';
import { CARS as MOCK_CARS } from '../constants';

export interface Review {
  id: string;
  car_id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface Promotion {
  code: string;
  discount_percent: number;
  description: string;
}

// --- CARS SERVICE ---

// Map Database Schema to App Schema
const mapCarFromDB = (dbCar: any): Car => {
  let imageUrl = dbCar.car_images?.[0]?.image_url || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=800';

  // Override images with local assets if available
  const nameLower = (dbCar.name || '').toLowerCase();
  const modelLower = (dbCar.model || '').toLowerCase();

  if (modelLower.includes('picanto') || nameLower.includes('picanto')) {
    imageUrl = '/picanto.png';
  } else if (modelLower.includes('t-cross') || nameLower.includes('t-cross')) {
    imageUrl = '/t-cross.png';
  } else if (modelLower.includes('virtus') || nameLower.includes('virtus')) {
    imageUrl = '/virtus.png';
  } else if (modelLower.includes('swift') || nameLower.includes('swift')) {
    imageUrl = '/swift.png';
  } else if (modelLower.includes('clio') || nameLower.includes('clio')) {
    imageUrl = '/clio5.png';
  } else if (modelLower.includes('i20') || nameLower.includes('i20')) {
    imageUrl = '/hyn.png';
  }

  return {
    id: dbCar.id, // UUID from DB
    name: dbCar.name,
    brand: dbCar.brand || '',
    model: dbCar.model || '',
    category: dbCar.category,
    price: dbCar.price_per_day,
    transmission: dbCar.transmission,
    fuel: dbCar.fuel_type,
    seats: dbCar.seats,
    doors: dbCar.doors || 4,
    luggage_capacity: dbCar.luggage_capacity || 2,
    year: dbCar.year,
    ac: dbCar.air_conditioning,
    image: imageUrl,
    quantity: dbCar.quantity || 1,
    isComingSoon: dbCar.status === 'coming_soon' || dbCar.status === 'maintenance',
    availableDate: dbCar.next_available_date ? new Date(dbCar.next_available_date).toLocaleDateString() : undefined,
    colors: (modelLower.includes('virtus') || nameLower.includes('virtus')) ? [
      { name: 'Silver', hex: '#CDCDC7', image: '/virtus.png' },
      { name: 'Grey', hex: '#706F6C', image: '/virtus2.png' }
    ] : (modelLower.includes('t-cross') || nameLower.includes('t-cross')) ? [
      { name: 'Black', hex: '#0D1213', image: '/t-cross.png' },
      { name: 'Dark Grey', hex: '#444444', image: '/t-cross2.png' } // Adjusted manually for visibility
    ] : (modelLower.includes('clio') || nameLower.includes('clio')) ? [
      { name: 'Iron Blue', hex: '#1a477d', image: '/clio5.png' },
      { name: 'Titanium Grey', hex: '#585c5f', image: '/clio5-2.png' },
      { name: 'Platinum Silver', hex: '#c8c9cb', image: '/clio5-3.png' },
      { name: 'Glacier White', hex: '#f7f8fa', image: '/clio5-4.png' },
      { name: 'Etoile Black', hex: '#1c1c1c', image: '/clio5-5.png' }
    ] : (modelLower.includes('i20') || nameLower.includes('i20')) ? [
      { name: "Blanc", hex: "#FFFFFF", image: "/hyn.png" },
      { name: "Gris", hex: "#808080", image: "/hyn.png" },
      { name: "Vert", hex: "#2E8B57", image: "/hyn.png" }
    ] : (modelLower.includes('picanto') || nameLower.includes('picanto')) ? [
      { name: "Blanc", hex: "#ffffff", image: "/picanto.png" },
      { name: "Vert Sauge", hex: "#95a595", image: "/picanto2.png" }
    ] : (modelLower.includes('swift') || nameLower.includes('swift')) ? [
      { name: "Standard", hex: "#D1D5DB", image: "/swift.png" },
      { name: "Edition 2", hex: "#4B5563", image: "/suzuki2.png" },
      { name: "Bleu", hex: "#3b82f6", image: "/bleu.png" }
    ] : undefined
  };
};

export const getCars = async (): Promise<Car[]> => {
  if (!isSupabaseConfigured) return MOCK_CARS; // Fallback to mock if not configured

  const { data, error } = await supabase
    .from('cars')
    .select(`
      *,
      car_images (image_url)
    `)
    .is('deleted_at', null)
    .or('is_available.eq.true,status.eq.maintenance,status.eq.coming_soon');

  if (error) {
    console.error('Error fetching cars:', error);
    return MOCK_CARS;
  }

  return data.map(mapCarFromDB);
};

export const getFeaturedCars = async (): Promise<Car[]> => {
  const cars = await getCars();
  return cars.slice(0, 3);
};

// --- BOOKING SERVICE ---

// Validate if a value is a valid UUID format (DB expects UUID for car_id)
const isValidUUID = (id: string | number): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(String(id));
};

export const checkAvailability = async (carId: string | number, startDate: string, endDate: string, color?: string): Promise<boolean> => {
  if (!isSupabaseConfigured) return true; // Always available in mock mode

  // If carId is not a valid UUID (e.g. numeric mock ID), skip DB check
  if (!isValidUUID(carId)) {
    console.warn('Non-UUID car ID detected, skipping DB availability check:', carId);
    return true;
  }

  try {
    // Use color-aware RPC if color is provided
    if (color) {
      const { data, error } = await supabase.rpc('check_car_availability_by_color', {
        p_car_id: carId,
        p_start_date: startDate,
        p_end_date: endDate,
        p_color: color
      });

      if (error) {
        console.warn('Color-aware RPC not available, falling back:', error.message);
        // Fallback to standard check
        return await checkAvailabilityStandard(carId, startDate, endDate);
      }
      return data === true;
    }

    // Standard check (no color)
    return await checkAvailabilityStandard(carId, startDate, endDate);
  } catch (err) {
    console.error('Availability check failed:', err);
    return await checkAvailabilityFallback(carId, startDate, endDate);
  }
};

const checkAvailabilityStandard = async (carId: string | number, startDate: string, endDate: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase.rpc('check_car_availability', {
      p_car_id: carId,
      p_start_date: startDate,
      p_end_date: endDate
    });

    if (error) {
      return await checkAvailabilityFallback(carId, startDate, endDate);
    }
    return data === true;
  } catch (err) {
    return await checkAvailabilityFallback(carId, startDate, endDate);
  }
};

// Check availability for ALL color variants of a car at once
export interface ColorAvailability {
  name: string;
  hex: string;
  image: string;
  available: boolean;
}

export const checkAllColorsAvailability = async (
  carId: string | number,
  colors: { name: string; hex: string; image: string }[],
  startDate: string,
  endDate: string
): Promise<ColorAvailability[]> => {
  if (!colors || colors.length === 0) return [];

  // Check each color in parallel
  const results = await Promise.all(
    colors.map(async (color) => {
      const available = await checkAvailability(carId, startDate, endDate, color.name);
      return { ...color, available };
    })
  );

  return results;
};

// Fallback method using direct query (for when RPC is not yet deployed)
const checkAvailabilityFallback = async (carId: string | number, startDate: string, endDate: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('id')
      .eq('car_id', carId)
      .neq('status', 'Cancelled')
      .or(`and(start_date.lte.${endDate},end_date.gte.${startDate})`);

    if (error) {
      console.error('Fallback availability check error:', error);
      // If RLS blocks the query, assume available rather than blocking all bookings
      return true;
    }

    return data.length === 0;
  } catch (err) {
    console.error('Fallback check failed:', err);
    return true;
  }
};

export interface BookingPayload {
  carId: string | number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  selectedColor?: string;
  selectedColorHex?: string;
}

export const createBooking = async (booking: BookingPayload) => {
  if (!isSupabaseConfigured) {
    console.log("Mock booking created:", booking);
    return { success: true, id: 'mock-id' };
  }

  let resolvedCarId = booking.carId;

  // If carId is not a valid UUID (mock data numeric ID), try to resolve the real UUID
  if (!isValidUUID(booking.carId)) {
    // Look up the car name from mock data to find the real DB car
    const mockCar = MOCK_CARS.find(c => c.id.toString() === booking.carId.toString());
    if (mockCar) {
      // First try: match based on model name (e.g. "Clio 5" or "Picanto")
      let { data: dbCar, error } = await supabase
        .from('cars')
        .select('id')
        .ilike('name', `%${mockCar.model}%`)
        .limit(1)
        .single();

      // Fallback: If not found, try searching by brand + model keywords separately if needed
      if (!dbCar) {
        const { data: retryDbCar } = await supabase
          .from('cars')
          .select('id')
          .ilike('name', `%${mockCar.brand}%`)
          .ilike('name', `%${mockCar.model}%`)
          .limit(1)
          .single();
        dbCar = retryDbCar;
      }

      if (dbCar) {
        resolvedCarId = dbCar.id;
      } else {
        console.error(`Car lookup failed for: ${mockCar.brand} ${mockCar.model}`);
        throw new Error("Car not found in database. Please refresh the page and try again.");
      }
    } else {
      throw new Error("Invalid car selection. Please refresh the page and try again.");
    }
  }

  // Double check availability to prevent race conditions
  const isAvailable = await checkAvailability(resolvedCarId, booking.startDate, booking.endDate);
  if (!isAvailable) {
    throw new Error("Car is no longer available for these dates.");
  }

  const { error } = await supabase
    .from('bookings')
    .insert([
      {
        car_id: resolvedCarId,
        customer_name: booking.customerName,
        customer_phone: booking.customerPhone,
        customer_email: booking.customerEmail,
        start_date: booking.startDate,
        end_date: booking.endDate,
        total_price: booking.totalPrice,
        selected_color: booking.selectedColor || null,
        selected_color_hex: booking.selectedColorHex || null,
        status: 'Pending'
      }
    ]);

  if (error) {
    throw error;
  }

  return { success: true };
};

// --- REVIEWS & PROMOTIONS ---

export const validatePromoCode = async (code: string): Promise<Promotion | null> => {
  if (!isSupabaseConfigured) {
    if (code === 'WELCOME10') return { code: 'WELCOME10', discount_percent: 10, description: 'Mock Discount' };
    return null;
  }

  const { data, error } = await supabase
    .from('promotions')
    .select('*')
    .eq('code', code)
    .eq('is_active', true)
    .gt('valid_until', new Date().toISOString())
    .single();

  if (error || !data) return null;
  return data;
};

export const getReviews = async (carId: string): Promise<Review[]> => {
  if (!isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('car_id', carId)
    .eq('is_approved', true) // Only approved reviews
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching reviews:', error);
    return [];
  }
  return data;
};

export const createReview = async (review: Omit<Review, 'id' | 'created_at'>): Promise<void> => {
  if (!isSupabaseConfigured) {
    console.log('Mock review submitted:', review);
    return;
  }

  const { error } = await supabase
    .from('reviews')
    .insert([{ ...review, is_approved: true }]); // Auto-approve for demo

  if (error) throw error;
};
