-- =====================================================================
-- MAGIC RC RENT A CAR — Security Hardening Migration
-- Run this ONCE in Supabase SQL Editor (Dashboard > SQL Editor)
-- =====================================================================
-- Date: 2026-02-14
-- Purpose: Fix all critical RLS issues identified in security audit
-- WARNING: Review each section before running. Customize to your needs.
-- =====================================================================


-- ═══════════════════════════════════════════════════════════════════════
-- STEP 1: Enable RLS on ALL tables (idempotent)
-- ═══════════════════════════════════════════════════════════════════════

ALTER TABLE IF EXISTS cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS admin_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS car_images ENABLE ROW LEVEL SECURITY;


-- ═══════════════════════════════════════════════════════════════════════
-- STEP 2: Create secure admin check function
-- ═══════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
    SELECT EXISTS (
        SELECT 1 FROM user_roles
        WHERE user_id = auth.uid()
        AND role IN ('admin', 'super_admin')
    );
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean AS $$
    SELECT EXISTS (
        SELECT 1 FROM user_roles
        WHERE user_id = auth.uid()
        AND role = 'super_admin'
    );
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

-- Restrict function execution
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

REVOKE ALL ON FUNCTION public.is_super_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;


-- ═══════════════════════════════════════════════════════════════════════
-- STEP 3: user_roles — Only see your own role
-- ═══════════════════════════════════════════════════════════════════════

-- Drop ALL existing policies on user_roles first
DO $$ 
DECLARE pol text;
BEGIN
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'user_roles' AND schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON user_roles', pol);
    END LOOP;
END $$;

-- Users can only read their own role
CREATE POLICY "Users read own role"
ON user_roles FOR SELECT
USING (auth.uid() = user_id);

-- Only super_admin can modify roles
CREATE POLICY "Super admin manages roles"
ON user_roles FOR ALL
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());


-- ═══════════════════════════════════════════════════════════════════════
-- STEP 4: cars — Public read, admin write
-- ═══════════════════════════════════════════════════════════════════════

DO $$ 
DECLARE pol text;
BEGIN
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'cars' AND schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON cars', pol);
    END LOOP;
END $$;

-- Anyone can view available cars (for the public website)
CREATE POLICY "Public can view cars"
ON cars FOR SELECT
USING (true);

-- Only admins can insert, update, delete cars
CREATE POLICY "Admins manage cars"
ON cars FOR INSERT
WITH CHECK (public.is_admin());

CREATE POLICY "Admins update cars"
ON cars FOR UPDATE
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Admins delete cars"
ON cars FOR DELETE
USING (public.is_admin());


-- ═══════════════════════════════════════════════════════════════════════
-- STEP 5: car_images — Public read, admin write
-- ═══════════════════════════════════════════════════════════════════════

DO $$ 
DECLARE pol text;
BEGIN
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'car_images' AND schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON car_images', pol);
    END LOOP;
END $$;

CREATE POLICY "Public can view car images"
ON car_images FOR SELECT
USING (true);

CREATE POLICY "Admins manage car images"
ON car_images FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- ═══════════════════════════════════════════════════════════════════════
-- STEP 6: bookings — Secure booking creation + admin management
-- ═══════════════════════════════════════════════════════════════════════

DO $$ 
DECLARE pol text;
BEGIN
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'bookings' AND schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON bookings', pol);
    END LOOP;
END $$;

-- Public can create bookings (with constraints enforced at DB level)
CREATE POLICY "Public can create bookings"
ON bookings FOR INSERT
WITH CHECK (
    -- Ensure required fields are present
    customer_name IS NOT NULL
    AND length(trim(customer_name)) > 0
    AND customer_email IS NOT NULL
    AND customer_phone IS NOT NULL
    AND start_date IS NOT NULL
    AND end_date IS NOT NULL
    AND total_price > 0
    AND status = 'Pending'
);

-- Only admins can view all bookings
CREATE POLICY "Admins view bookings"
ON bookings FOR SELECT
USING (public.is_admin());

-- Only admins can update booking status
CREATE POLICY "Admins update bookings"
ON bookings FOR UPDATE
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Only super_admin can delete bookings
CREATE POLICY "Super admin delete bookings"
ON bookings FOR DELETE
USING (public.is_super_admin());


-- ═══════════════════════════════════════════════════════════════════════
-- STEP 7: admin_logs — Admin read-only, system write
-- ═══════════════════════════════════════════════════════════════════════

DO $$ 
DECLARE pol text;
BEGIN
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'admin_logs' AND schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON admin_logs', pol);
    END LOOP;
END $$;

-- Admins can view logs
CREATE POLICY "Admins view logs"
ON admin_logs FOR SELECT
USING (public.is_admin());

-- Admins can insert logs (for action logging)
CREATE POLICY "Admins insert logs"
ON admin_logs FOR INSERT
WITH CHECK (public.is_admin());

-- Nobody can update or delete logs (immutable audit trail)
-- (No UPDATE or DELETE policies = denied by default with RLS enabled)


-- ═══════════════════════════════════════════════════════════════════════
-- STEP 8: Database constraints for bookings
-- ═══════════════════════════════════════════════════════════════════════

-- Add constraints if they don't exist (safe to run multiple times)
DO $$
BEGIN
    -- Valid date range
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_valid_dates') THEN
        ALTER TABLE bookings ADD CONSTRAINT chk_valid_dates
            CHECK (end_date > start_date);
    END IF;

    -- Positive price
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_positive_price') THEN
        ALTER TABLE bookings ADD CONSTRAINT chk_positive_price
            CHECK (total_price > 0);
    END IF;

    -- Customer name not empty
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_name_not_empty') THEN
        ALTER TABLE bookings ADD CONSTRAINT chk_name_not_empty
            CHECK (customer_name IS NOT NULL AND length(trim(customer_name)) >= 2);
    END IF;

    -- Email basic format
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_email_format') THEN
        ALTER TABLE bookings ADD CONSTRAINT chk_email_format
            CHECK (customer_email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');
    END IF;

    -- Max booking duration (365 days)
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_max_duration') THEN
        ALTER TABLE bookings ADD CONSTRAINT chk_max_duration
            CHECK (end_date - start_date <= 365);
    END IF;
END $$;


-- ═══════════════════════════════════════════════════════════════════════
-- STEP 9: Verify — Run this to see the final state
-- ═══════════════════════════════════════════════════════════════════════

SELECT tablename, policyname, permissive, roles, cmd,
    CASE
        WHEN qual::text LIKE '%is_admin()%' THEN '✅ ADMIN ONLY'
        WHEN qual::text LIKE '%is_super_admin()%' THEN '✅ SUPER ADMIN ONLY'
        WHEN qual::text LIKE '%auth.uid()%' THEN '✅ OWN DATA ONLY'
        WHEN qual::text = 'true' THEN '⚠️ PUBLIC READ'
        ELSE '📋 Custom'
    END AS security_level
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
