-- Add is_featured column to paintings table
ALTER TABLE public.paintings 
ADD COLUMN is_featured boolean NOT NULL DEFAULT false;