-- ============================================================
-- PROMOTION SYSTEM
-- ============================================================

CREATE TABLE IF NOT EXISTS public.promotions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  code text UNIQUE NOT NULL,
  discount_percent integer CHECK (discount_percent > 0 AND discount_percent <= 100),
  valid_from timestamp with time zone DEFAULT now(),
  valid_until timestamp with time zone,
  is_active boolean DEFAULT true,
  description text
);

-- RLS
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public promotions are viewable" 
ON public.promotions FOR SELECT 
USING (is_active = true AND (valid_until IS NULL OR valid_until > now()));

-- Add dummy promo code
INSERT INTO public.promotions (code, discount_percent, description, valid_until)
VALUES ('WELCOME10', 10, '10% off your first booking!', now() + interval '1 year')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.promotions (code, discount_percent, description, valid_until)
VALUES ('SUMMER20', 20, 'Seasonal 20% discount', now() + interval '3 months')
ON CONFLICT (code) DO NOTHING;
