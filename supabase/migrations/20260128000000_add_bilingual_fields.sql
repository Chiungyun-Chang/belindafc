-- Add bilingual fields (Chinese/Traditional) to paintings table
ALTER TABLE paintings 
ADD COLUMN IF NOT EXISTS title_tw TEXT,
ADD COLUMN IF NOT EXISTS description_tw TEXT,
ADD COLUMN IF NOT EXISTS medium_tw TEXT;

-- Add bilingual fields to exhibitions table
ALTER TABLE exhibitions 
ADD COLUMN IF NOT EXISTS title_tw TEXT,
ADD COLUMN IF NOT EXISTS description_tw TEXT,
ADD COLUMN IF NOT EXISTS venue_tw TEXT,
ADD COLUMN IF NOT EXISTS location_tw TEXT;

-- Add bilingual fields to about table
ALTER TABLE about 
ADD COLUMN IF NOT EXISTS bio_tw TEXT,
ADD COLUMN IF NOT EXISTS artist_statement_tw TEXT;

-- Add comment to document the purpose
COMMENT ON COLUMN paintings.title_tw IS 'Traditional Chinese translation of title';
COMMENT ON COLUMN paintings.description_tw IS 'Traditional Chinese translation of description';
COMMENT ON COLUMN paintings.medium_tw IS 'Traditional Chinese translation of medium';

COMMENT ON COLUMN exhibitions.title_tw IS 'Traditional Chinese translation of title';
COMMENT ON COLUMN exhibitions.description_tw IS 'Traditional Chinese translation of description';
COMMENT ON COLUMN exhibitions.venue_tw IS 'Traditional Chinese translation of venue';
COMMENT ON COLUMN exhibitions.location_tw IS 'Traditional Chinese translation of location';

COMMENT ON COLUMN about.bio_tw IS 'Traditional Chinese translation of bio';
COMMENT ON COLUMN about.artist_statement_tw IS 'Traditional Chinese translation of artist statement';
