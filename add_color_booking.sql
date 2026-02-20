-- ================================================================
-- MIGRATION: Add color-based booking support
-- Run this in Supabase SQL Editor
-- ================================================================

-- 1. Add selected_color column to bookings table
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS selected_color TEXT DEFAULT NULL;

-- 2. Add selected_color_hex column (for display purposes)
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS selected_color_hex TEXT DEFAULT NULL;

-- 3. Create or replace the availability check function to support color filtering
CREATE OR REPLACE FUNCTION check_car_availability_by_color(
  p_car_id UUID,
  p_start_date DATE,
  p_end_date DATE,
  p_color TEXT DEFAULT NULL
) RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- If no color specified, check overall car availability (backwards compatible)
  IF p_color IS NULL OR p_color = '' THEN
    RETURN NOT EXISTS (
      SELECT 1 FROM bookings
      WHERE car_id = p_car_id
        AND status != 'Cancelled'
        AND start_date <= p_end_date
        AND end_date >= p_start_date
    );
  END IF;

  -- Check availability for specific color
  RETURN NOT EXISTS (
    SELECT 1 FROM bookings
    WHERE car_id = p_car_id
      AND selected_color = p_color
      AND status != 'Cancelled'
      AND start_date <= p_end_date
      AND end_date >= p_start_date
  );
END;
$$;

-- 4. Grant access to the new function
GRANT EXECUTE ON FUNCTION check_car_availability_by_color TO anon, authenticated;

-- 5. Index for faster color-based availability queries
CREATE INDEX IF NOT EXISTS idx_bookings_car_color_dates 
ON bookings (car_id, selected_color, start_date, end_date) 
WHERE status != 'Cancelled';

SELECT 'Migration complete: Color-based booking support added.' AS result;
