-- Add category column to paintings table
ALTER TABLE paintings ADD COLUMN IF NOT EXISTS category TEXT;

-- Optional: Add constraint to ensure only valid categories if desired (or handle in frontend)
-- Categories: 'American Horizons', 'Echoes of Formosa', 'Global Chronicles', 'Fragments of Life', 'Master Studies'
