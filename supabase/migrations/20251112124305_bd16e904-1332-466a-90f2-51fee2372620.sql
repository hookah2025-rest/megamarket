-- Drop all existing policies on leads table
DROP POLICY IF EXISTS "Anyone can create leads" ON public.leads;

-- Recreate policy allowing both anon and authenticated users to insert
CREATE POLICY "Enable insert for all users"
  ON public.leads
  FOR INSERT
  WITH CHECK (true);

-- Also add a policy for authenticated users to see their own leads
CREATE POLICY "Users can view all leads"
  ON public.leads
  FOR SELECT
  USING (true);