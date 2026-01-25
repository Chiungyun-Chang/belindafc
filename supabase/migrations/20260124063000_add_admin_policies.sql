-- Add policies for admin operations on paintings and exhibitions
-- Since this is a simple portfolio without authentication, we allow all operations

-- Allow all operations on paintings (for admin use)
CREATE POLICY "Allow insert for paintings" 
ON public.paintings 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow update for paintings" 
ON public.paintings 
FOR UPDATE 
USING (true)
WITH CHECK (true);

CREATE POLICY "Allow delete for paintings" 
ON public.paintings 
FOR DELETE 
USING (true);

-- Allow all operations on exhibitions (for admin use)
CREATE POLICY "Allow insert for exhibitions" 
ON public.exhibitions 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow update for exhibitions" 
ON public.exhibitions 
FOR UPDATE 
USING (true)
WITH CHECK (true);

CREATE POLICY "Allow delete for exhibitions" 
ON public.exhibitions 
FOR DELETE 
USING (true);
