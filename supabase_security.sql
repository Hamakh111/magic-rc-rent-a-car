-- ============================================================
-- SECURE RLS POLICIES MIGRATION
-- Enforces strict Role-Based Access Control (RBAC) at DB Level
-- ============================================================

-- 1. CARS TABLE
-- Drop weak policies
DROP POLICY IF EXISTS "Admin cars manage" ON cars;
DROP POLICY IF EXISTS "Public cars view" ON cars;

-- Re-create strict policies
CREATE POLICY "Public cars view" 
  ON cars FOR SELECT 
  USING (true);

CREATE POLICY "Admins manage cars" 
  ON cars FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role IN ('admin', 'super_admin')
    )
  );

-- 2. BOOKINGS TABLE
-- Drop weak policies
DROP POLICY IF EXISTS "Admin manage bookings" ON bookings;
DROP POLICY IF EXISTS "Public create booking" ON bookings;

-- Re-create strict policies
CREATE POLICY "Public create booking" 
  ON bookings FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Admins manage bookings" 
  ON bookings FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role IN ('admin', 'super_admin', 'manager')
    )
  );
-- Note: 'manager' role added for bookings as per typical requirements

-- 3. USER_ROLES TABLE
-- Drop weak policies
DROP POLICY IF EXISTS "Super Admins manage roles" ON user_roles;
DROP POLICY IF EXISTS "Read own role" ON user_roles;

-- Re-create strict policies
CREATE POLICY "Read own role" 
  ON user_roles FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Super Admins manage roles" 
  ON user_roles FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'super_admin'
    )
  );

-- 4. CAR IMAGES (Storage handled by bucket policies usually, but table needs RLS too)
DROP POLICY IF EXISTS "Admin images manage" ON car_images;
DROP POLICY IF EXISTS "Public images view" ON car_images;

CREATE POLICY "Public images view" 
  ON car_images FOR SELECT 
  USING (true);

CREATE POLICY "Admins manage images" 
  ON car_images FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role IN ('admin', 'super_admin')
    )
  );
