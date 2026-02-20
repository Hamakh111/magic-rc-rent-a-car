
export type Language = 'fr' | 'ar';

export interface Car {
  id: number | string;
  name: string;
  brand: string;
  model: string;
  category: 'Economy' | 'SUV' | 'Sedan' | 'Compact' | 'Hatchback';
  price: number;
  transmission: 'Manual' | 'Automatic';
  fuel: 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric';
  seats: number;
  doors: number;
  luggage_capacity: number;
  year: number;
  image: string;
  ac: boolean;
  quantity?: number;
  isComingSoon?: boolean;
  available?: boolean;
  is_available?: boolean;
  status?: 'available' | 'rented' | 'maintenance';
  availableDate?: string;
  colors?: {
    name: string;
    hex: string;
    image: string;
  }[];
}

export interface Testimonial {
  id: number;
  name: string;
  comment: string;
  rating: number;
}

export interface PricingTier {
  duration: string;
  discount: string;
}

export interface Booking {
  carId: number;
  startDate: string;
  endDate: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export type PageRoute = 'home' | 'cars' | 'pricing' | 'reservation' | 'about' | 'contact' | 'faq' | 'terms' | 'privacy' | 'conditions' | 'cancellation';
