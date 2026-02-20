-- =====================================================
-- Fix: Add deleted_at column to cars table
-- This column is required for soft-delete functionality
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor)
-- =====================================================

-- Add the deleted_at column (nullable timestamp)
ALTER TABLE cars 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;

-- Also ensure the 'status' column exists with a default
-- (the admin panel uses 'available', 'rented', 'maintenance')
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'cars' AND column_name = 'status'
    ) THEN
        ALTER TABLE cars ADD COLUMN status TEXT DEFAULT 'available';
    END IF;
END $$;

-- Also ensure 'maintenance_notes' and 'next_available_date' columns exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'cars' AND column_name = 'maintenance_notes'
    ) THEN
        ALTER TABLE cars ADD COLUMN maintenance_notes TEXT DEFAULT NULL;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'cars' AND column_name = 'next_available_date'
    ) THEN
        ALTER TABLE cars ADD COLUMN next_available_date DATE DEFAULT NULL;
    END IF;
END $$;

-- Verify the column was added
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'cars' 
ORDER BY ordinal_position;
