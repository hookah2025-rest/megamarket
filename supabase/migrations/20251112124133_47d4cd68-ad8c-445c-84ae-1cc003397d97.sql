-- Drop existing policy
DROP POLICY IF EXISTS "Anyone can create leads" ON public.leads;

-- Create new policy that allows anonymous users to insert
CREATE POLICY "Anyone can create leads"
  ON public.leads
  FOR INSERT
  TO anon
  WITH CHECK (true);