
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Create table: cars
create table if not exists cars (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  category text check (category in ('Economy','Comfort','SUV','Luxury')),
  price_per_day numeric not null,
  transmission text check (transmission in ('Manual','Automatic')),
  fuel_type text,
  seats integer,
  year integer,
  air_conditioning boolean default true,
  description text,
  is_available boolean default true,
  created_at timestamp default now()
);

-- 2. Create table: car_images
create table if not exists car_images (
  id uuid primary key default uuid_generate_v4(),
  car_id uuid references cars(id) on delete cascade,
  image_url text not null,
  created_at timestamp default now()
);

-- 3. Create table: bookings
create table if not exists bookings (
  id uuid primary key default uuid_generate_v4(),
  car_id uuid references cars(id),
  customer_name text,
  customer_phone text,
  customer_email text,
  start_date date,
  end_date date,
  total_price numeric,
  status text check (status in ('Pending','Confirmed','Cancelled')) default 'Pending',
  created_at timestamp default now()
);

-- 4. Enable Row Level Security (RLS)
alter table cars enable row level security;
alter table car_images enable row level security;
alter table bookings enable row level security;

-- 5. RLS Policies

-- CARS: Everyone can view, only admins can edit
create policy "Public cars view" 
  on cars for select 
  using (true);

create policy "Admin cars manage" 
  on cars for all 
  using (auth.role() = 'authenticated');

-- CAR IMAGES: Everyone can view, only admins can edit
create policy "Public images view" 
  on car_images for select 
  using (true);

create policy "Admin images manage" 
  on car_images for all 
  using (auth.role() = 'authenticated');

-- BOOKINGS: Public can insert (create), Only Admins can view/edit
create policy "Public create booking" 
  on bookings for insert 
  with check (true);

create policy "Admin manage bookings" 
  on bookings for all 
  using (auth.role() = 'authenticated');

-- 6. Indexes for Performance
create index if not exists idx_bookings_dates on bookings(start_date, end_date);
create index if not exists idx_cars_category on cars(category);
create index if not exists idx_bookings_status on bookings(status);
create index if not exists idx_bookings_car_id on bookings(car_id);

-- 7. Storage Bucket for Car Images (run in Supabase Dashboard > Storage)
-- Create a public bucket named "car-images"
-- insert into storage.buckets (id, name, public) values ('car-images', 'car-images', true);

-- 8. Seed Data (Optional)
-- insert into cars (name, category, price_per_day, transmission, fuel_type, seats, year) values 
-- ('Renault Clio 5', 'Economy', 80, 'Manual', 'Essence', 5, 2023),
-- ('KIA Picanto', 'Economy', 70, 'Automatic', 'Essence', 4, 2024),
-- ('Volkswagen Golf 8', 'Comfort', 150, 'Automatic', 'Diesel', 5, 2023),
-- ('Mercedes Benz C-Class', 'Luxury', 350, 'Automatic', 'Diesel', 5, 2024),
-- ('Range Rover Evoque', 'SUV', 400, 'Automatic', 'Hybrid', 5, 2023),
-- ('Peugeot 3008', 'SUV', 200, 'Manual', 'Diesel', 5, 2022);

-- 9. Enterprise Upgrade: Roles & Logs

-- Create table: user_roles
create table if not exists user_roles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  role text check (role in ('super_admin', 'admin', 'manager', 'viewer')) not null default 'viewer',
  created_at timestamp default now(),
  constraint user_roles_user_id_key unique (user_id)
);

-- Enable RLS for user_roles
alter table user_roles enable row level security;

-- Policies for user_roles
create policy "Read own role" 
  on user_roles for select 
  using (auth.uid() = user_id);

create policy "Super Admins manage roles" 
  on user_roles for all 
  using (
    exists (
      select 1 from user_roles 
      where user_id = auth.uid() 
      and role = 'super_admin'
    )
  );

-- Create table: admin_logs
create table if not exists admin_logs (
  id uuid primary key default uuid_generate_v4(),
  admin_id uuid references auth.users(id),
  action text not null,
  target_table text,
  target_id uuid,
  details jsonb,
  created_at timestamp default now()
);

-- Enable RLS for admin_logs
alter table admin_logs enable row level security;

-- Policies for admin_logs
create policy "Admins view logs" 
  on admin_logs for select 
  using (
    exists (
      select 1 from user_roles 
      where user_id = auth.uid() 
      and role in ('super_admin', 'admin')
    )
  );

create policy "System insert logs" 
  on admin_logs for insert 
  with check (auth.uid() = admin_id);

-- Update cars table with soft delete
alter table cars add column if not exists deleted_at timestamp;

-- Update bookings table with contract_url and soft delete
alter table bookings add column if not exists contract_url text;
alter table bookings add column if not exists deleted_at timestamp;

-- Create bucket for contracts (if not exists)
-- insert into storage.buckets (id, name, public) values ('contracts', 'contracts', false);

-- ============================================================
-- 10. Car Name Standardization Migration
-- Adds brand, model, slug columns and migrates existing data
-- ============================================================

-- Step 1: Add new columns
alter table cars add column if not exists brand text;
alter table cars add column if not exists model text;
alter table cars add column if not exists slug text;

-- Step 2: Migrate existing data with typo corrections
-- Known corrections:
--   "suzuki swift"  → Suzuki / Swift
--   "polo tcross"   → Volkswagen / T-Cross
--   "kia pecnato"   → Kia / Picanto
--   "vertus"        → Volkswagen / Virtus
--   "clio 4"        → Renault / Clio 4
--   "clio 5" or "renault clio 5" → Renault / Clio 5
--   Standard names like "Renault Clio 5", "KIA Picanto", etc.

UPDATE cars SET
  brand = CASE
    WHEN lower(name) LIKE '%suzuki%'   THEN 'Suzuki'
    WHEN lower(name) LIKE '%polo%'     THEN 'Volkswagen'
    WHEN lower(name) LIKE '%tcross%'   THEN 'Volkswagen'
    WHEN lower(name) LIKE '%t-cross%'  THEN 'Volkswagen'
    WHEN lower(name) LIKE '%vertus%'   THEN 'Volkswagen'
    WHEN lower(name) LIKE '%virtus%'   THEN 'Volkswagen'
    WHEN lower(name) LIKE '%golf%'     THEN 'Volkswagen'
    WHEN lower(name) LIKE '%kia%'      THEN 'Kia'
    WHEN lower(name) LIKE '%pecnato%'  THEN 'Kia'
    WHEN lower(name) LIKE '%picanto%'  THEN 'Kia'
    WHEN lower(name) LIKE '%clio%'     THEN 'Renault'
    WHEN lower(name) LIKE '%renault%'  THEN 'Renault'
    WHEN lower(name) LIKE '%peugeot%'  THEN 'Peugeot'
    WHEN lower(name) LIKE '%mercedes%' THEN 'Mercedes'
    WHEN lower(name) LIKE '%range%'    THEN 'Range Rover'
    WHEN lower(name) LIKE '%bmw%'      THEN 'BMW'
    WHEN lower(name) LIKE '%hyundai%'  THEN 'Hyundai'
    WHEN lower(name) LIKE '%toyota%'   THEN 'Toyota'
    WHEN lower(name) LIKE '%fiat%'     THEN 'Fiat'
    WHEN lower(name) LIKE '%citroen%'  THEN 'Citroën'
    WHEN lower(name) LIKE '%dacia%'    THEN 'Dacia'
    ELSE split_part(name, ' ', 1)
  END,
  model = CASE
    WHEN lower(name) LIKE '%suzuki%swift%'  THEN 'Swift'
    WHEN lower(name) LIKE '%polo%'          THEN 'T-Cross'
    WHEN lower(name) LIKE '%tcross%'        THEN 'T-Cross'
    WHEN lower(name) LIKE '%t-cross%'       THEN 'T-Cross'
    WHEN lower(name) LIKE '%vertus%'        THEN 'Virtus'
    WHEN lower(name) LIKE '%virtus%'        THEN 'Virtus'
    WHEN lower(name) LIKE '%golf%'          THEN regexp_replace(name, '(?i).*golf\s*', 'Golf ', 'i')
    WHEN lower(name) LIKE '%pecnato%'       THEN 'Picanto'
    WHEN lower(name) LIKE '%picanto%'       THEN 'Picanto'
    WHEN lower(name) = 'clio 4'             THEN 'Clio 4'
    WHEN lower(name) = 'clio 5'             THEN 'Clio 5'
    WHEN lower(name) LIKE '%clio%5%'        THEN 'Clio 5'
    WHEN lower(name) LIKE '%clio%4%'        THEN 'Clio 4'
    WHEN lower(name) LIKE '%clio%'          THEN regexp_replace(name, '(?i).*clio\s*', 'Clio ', 'i')
    WHEN lower(name) LIKE '%3008%'          THEN '3008'
    WHEN lower(name) LIKE '%c-class%'       THEN 'C-Class'
    WHEN lower(name) LIKE '%evoque%'        THEN 'Evoque'
    ELSE trim(substring(name from position(' ' in name) + 1))
  END
WHERE brand IS NULL OR model IS NULL;

-- Step 3: Update the name column to be consistent (Brand + Model)
UPDATE cars SET name = brand || ' ' || model
WHERE brand IS NOT NULL AND model IS NOT NULL;

-- Step 4: Generate slugs
UPDATE cars SET slug = lower(replace(replace(brand || '-' || model, ' ', '-'), '--', '-'))
WHERE slug IS NULL AND brand IS NOT NULL AND model IS NOT NULL;

-- Step 5: Set NOT NULL constraints (only after data is migrated)
-- ALTER TABLE cars ALTER COLUMN brand SET NOT NULL;
-- ALTER TABLE cars ALTER COLUMN model SET NOT NULL;
-- Uncomment above after verifying all rows have brand/model values

-- Step 6: Add unique constraint and indexes
CREATE UNIQUE INDEX IF NOT EXISTS idx_cars_brand_model ON cars(brand, model) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_cars_slug ON cars(slug);
CREATE INDEX IF NOT EXISTS idx_cars_brand ON cars(brand);

-- ============================================================
-- 11. Core Rental System Upgrade
-- Status system, advanced pricing, extended specs
-- ============================================================

-- Step 1: Add status system columns
ALTER TABLE cars ADD COLUMN IF NOT EXISTS status text DEFAULT 'available'
  CHECK (status IN ('available', 'rented', 'maintenance'));
ALTER TABLE cars ADD COLUMN IF NOT EXISTS next_available_date date;
ALTER TABLE cars ADD COLUMN IF NOT EXISTS maintenance_notes text;

-- Step 2: Migrate is_available → status
UPDATE cars SET status = CASE
  WHEN is_available = true THEN 'available'
  WHEN is_available = false THEN 'rented'
  ELSE 'available'
END
WHERE status IS NULL;

-- Step 3: Advanced pricing columns
ALTER TABLE cars ADD COLUMN IF NOT EXISTS price_per_week numeric;
ALTER TABLE cars ADD COLUMN IF NOT EXISTS price_per_month numeric;
ALTER TABLE cars ADD COLUMN IF NOT EXISTS deposit_amount numeric DEFAULT 0;

-- Step 4: Auto-calculate weekly/monthly from daily if not set
UPDATE cars SET
  price_per_week = COALESCE(price_per_week, price_per_day * 6),
  price_per_month = COALESCE(price_per_month, price_per_day * 22),
  deposit_amount = COALESCE(deposit_amount, price_per_day * 3)
WHERE price_per_week IS NULL OR price_per_month IS NULL;

-- Step 5: Extended specifications
ALTER TABLE cars ADD COLUMN IF NOT EXISTS doors integer DEFAULT 4;
ALTER TABLE cars ADD COLUMN IF NOT EXISTS luggage_capacity integer DEFAULT 2;

-- Step 6: Update category constraint
-- Drop old constraint (if exists) and add new one
ALTER TABLE cars DROP CONSTRAINT IF EXISTS cars_category_check;
ALTER TABLE cars ADD CONSTRAINT cars_category_check
  CHECK (category IN ('Economy', 'SUV', 'Sedan', 'Compact', 'Hatchback'));

-- Migrate existing categories
UPDATE cars SET category = 'Sedan' WHERE category = 'Comfort';
UPDATE cars SET category = 'Sedan' WHERE category = 'Luxury';

-- Step 7: Update fuel_type constraint
ALTER TABLE cars DROP CONSTRAINT IF EXISTS cars_fuel_type_check;
ALTER TABLE cars ADD CONSTRAINT cars_fuel_type_check
  CHECK (fuel_type IN ('Petrol', 'Diesel', 'Hybrid', 'Electric'));

-- Migrate existing fuel types
UPDATE cars SET fuel_type = 'Petrol' WHERE lower(fuel_type) IN ('essence', 'petrol', 'gasoline');
UPDATE cars SET fuel_type = 'Diesel' WHERE lower(fuel_type) = 'diesel';
UPDATE cars SET fuel_type = 'Hybrid' WHERE lower(fuel_type) = 'hybrid';
UPDATE cars SET fuel_type = 'Electric' WHERE lower(fuel_type) = 'electric';

-- Step 8: Add index for status queries
CREATE INDEX IF NOT EXISTS idx_cars_status ON cars(status);
CREATE INDEX IF NOT EXISTS idx_cars_category ON cars(category);
