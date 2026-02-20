-- ================================================================
-- MIGRATION: Update car fleet quantities
-- Run this in Supabase SQL Editor
-- ================================================================

-- Ensure quantity column exists
ALTER TABLE cars ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 1;

-- Update quantities per car model and transmission
-- 2x Volkswagen T-Cross
UPDATE cars SET quantity = 2 
WHERE LOWER(model) LIKE '%t-cross%' OR LOWER(name) LIKE '%t-cross%';

-- 3x Volkswagen Virtus
UPDATE cars SET quantity = 3 
WHERE LOWER(model) LIKE '%virtus%' OR LOWER(name) LIKE '%virtus%';

-- 5x Renault Clio 5
UPDATE cars SET quantity = 5 
WHERE LOWER(model) LIKE '%clio%' OR LOWER(name) LIKE '%clio%';

-- 3x Kia Picanto Manual
UPDATE cars SET quantity = 3 
WHERE (LOWER(model) LIKE '%picanto%' OR LOWER(name) LIKE '%picanto%') 
  AND LOWER(transmission) = 'manual';

-- 2x Kia Picanto Automatic
UPDATE cars SET quantity = 2 
WHERE (LOWER(model) LIKE '%picanto%' OR LOWER(name) LIKE '%picanto%') 
  AND LOWER(transmission) = 'automatic';

-- 5x Suzuki Swift
UPDATE cars SET quantity = 5 
WHERE LOWER(model) LIKE '%swift%' OR LOWER(name) LIKE '%swift%';

-- 5x Hyundai i20 (both Manual and Automatic)
UPDATE cars SET quantity = 5 
WHERE LOWER(model) LIKE '%i20%' OR LOWER(name) LIKE '%i20%';

-- Verify
SELECT name, model, transmission, quantity, status 
FROM cars 
WHERE deleted_at IS NULL 
ORDER BY name;
