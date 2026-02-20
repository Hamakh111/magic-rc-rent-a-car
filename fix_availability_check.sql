-- ==========================================
-- FIX: Public Availability Check
-- Problem: RLS on bookings table blocks public 
-- users from running the availability check query.
-- Solution: Create a SECURITY DEFINER function 
-- that bypasses RLS to check for date overlaps.
-- ==========================================

-- Create the availability check function
CREATE OR REPLACE FUNCTION public.check_car_availability(
  p_car_id uuid,
  p_start_date date,
  p_end_date date
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER  -- Runs as the function owner (bypasses RLS)
SET search_path = public
AS $$
DECLARE
  overlap_count integer;
BEGIN
  SELECT count(*) INTO overlap_count
  FROM bookings
  WHERE car_id = p_car_id
    AND status != 'Cancelled'
    AND start_date <= p_end_date
    AND end_date >= p_start_date;
  
  RETURN overlap_count = 0;
END;
$$;

-- Grant public access to the function
GRANT EXECUTE ON FUNCTION public.check_car_availability(uuid, date, date) TO anon;
GRANT EXECUTE ON FUNCTION public.check_car_availability(uuid, date, date) TO authenticated;
