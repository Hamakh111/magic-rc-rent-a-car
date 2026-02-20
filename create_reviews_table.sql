-- ============================================================
-- REVIEWS SYSTEM
-- ============================================================

CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  car_id uuid REFERENCES public.cars(id) ON DELETE CASCADE,
  user_name text NOT NULL,
  rating integer CHECK (rating >= 1 AND rating <= 5),
  comment text,
  is_approved boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- Enable RLS
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read approved reviews
CREATE POLICY "Public reviews are viewable by everyone" 
ON public.reviews FOR SELECT 
USING (is_approved = true);

-- Policy: Anyone can insert a review (moderation can be added later)
CREATE POLICY "Anyone can create a review" 
ON public.reviews FOR INSERT 
WITH CHECK (true);

-- Add some dummy reviews for testing
INSERT INTO public.reviews (car_id, user_name, rating, comment)
SELECT id, 'John Doe', 5, 'Great car, very clean and smooth drive!'
FROM public.cars LIMIT 1;

INSERT INTO public.reviews (car_id, user_name, rating, comment)
SELECT id, 'Sarah Smith', 4, 'Good service, but pickup was slightly delayed.'
FROM public.cars LIMIT 1;
