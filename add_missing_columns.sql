-- ============================================================
-- ADD MISSING COLUMNS
-- Fixes: "column cars.deleted_at does not exist"
-- ============================================================

-- 1. Add deleted_at for Soft Delete functionality
ALTER TABLE public.cars 
ADD COLUMN IF NOT EXISTS deleted_at timestamp with time zone DEFAULT NULL;

-- 2. Ensure status column exists (just in case)
ALTER TABLE public.cars 
ADD COLUMN IF NOT EXISTS status text DEFAULT 'available';

-- 3. Add index for performance
CREATE INDEX IF NOT EXISTS idx_cars_deleted_at ON public.cars(deleted_at);

-- 4. Verify user_roles table exists (for the other error you saw earlier)
CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  role text CHECK (role IN ('super_admin', 'admin', 'manager', 'viewer')) NOT NULL DEFAULT 'viewer',
  CONSTRAINT user_roles_user_id_key UNIQUE (user_id)
);
