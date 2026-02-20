-- =====================================================
-- Update Cars Table Schema
-- Run this in Supabase SQL Editor to Ensure All Columns Exist
-- =====================================================

ALTER TABLE cars 
ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS deposit_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS luggage_capacity INTEGER DEFAULT 2,
ADD COLUMN IF NOT EXISTS air_conditioning BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS doors INTEGER DEFAULT 4,
ADD COLUMN IF NOT EXISTS seats INTEGER DEFAULT 5,
ADD COLUMN IF NOT EXISTS year INTEGER DEFAULT 2024,
ADD COLUMN IF NOT EXISTS fuel_type TEXT DEFAULT 'Petrol',
ADD COLUMN IF NOT EXISTS transmission TEXT DEFAULT 'Manual',
ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS is_available BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS slug TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS name TEXT DEFAULT '';

-- Ensure price columns exist
ALTER TABLE cars 
ADD COLUMN IF NOT EXISTS price_per_day NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS price_per_week NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS price_per_month NUMERIC DEFAULT 0;

-- Ensure category exists
ALTER TABLE cars 
ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Economy';

-- Output the current schema to verify
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'cars';
