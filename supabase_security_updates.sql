-- ==========================================
-- ADMIN PANEL SECURITY UPDATES
-- Enable RLS and add strict policies
-- ==========================================

-- 1. Enable RLS on sensitive tables
ALTER TABLE cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;
-- Assuming 'user_roles' and 'analytics' exist (if not, commands will fail or be ignored, but checking existence is good practice)
-- ALTER TABLE analytics ENABLE ROW LEVEL SECURITY; 
-- ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- 2. Create Helper Function to check if user is admin
-- (This avoids repeating the subquery in every policy)
CREATE OR REPLACE FUNCTION auth.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid()
    AND role IN ('admin', 'super_admin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Policies for 'cars' Table
-- Allow public read access (for the main website)
CREATE POLICY "Public can view available cars"
ON cars FOR SELECT
USING (true);

-- Allow admins full access
CREATE POLICY "Admins can insert cars"
ON cars FOR INSERT
WITH CHECK (auth.is_admin());

CREATE POLICY "Admins can update cars"
ON cars FOR UPDATE
USING (auth.is_admin());

CREATE POLICY "Admins can delete cars"
ON cars FOR DELETE
USING (auth.is_admin());

-- 4. Policies for 'bookings' Table
-- Users can see their own bookings (if you have user accounts), or admins can see all
-- For now, assuming admins need to see all.
CREATE POLICY "Admins can view all bookings"
ON bookings FOR SELECT
USING (auth.is_admin());

CREATE POLICY "Admins can update bookings"
ON bookings FOR UPDATE
USING (auth.is_admin());

CREATE POLICY "Admins can delete bookings"
ON bookings FOR DELETE
USING (auth.is_admin());

-- Allow public to create bookings (if that's the flow)
-- If bookings are public but no auth, RLS might block them unless we allow anon insert
CREATE POLICY "Public can create bookings"
ON bookings FOR INSERT
WITH CHECK (true); 
-- Note: 'true' allows anyone. If you only want auth users, use 'auth.role() = 'authenticated''.

-- 5. Policies for 'admin_logs'
-- Only admins can view logs
CREATE POLICY "Admins can view logs"
ON admin_logs FOR SELECT
USING (auth.is_admin());

-- System/Admins can insert logs
CREATE POLICY "Admins can insert logs"
ON admin_logs FOR INSERT
WITH CHECK (auth.is_admin());

-- 6. Policies for 'user_roles'
-- Only super_admins should modify roles (optional refinement)
-- For now, let's allow admins to read roles to know their own status (though the function uses security definer)
CREATE POLICY "Users can read own role"
ON user_roles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Super Admins can manage roles"
ON user_roles FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid() AND role = 'super_admin'
  )
);
