-- SQL script to enable public read access to companies table
-- Execute this in your Supabase SQL Editor

-- Enable RLS on companies table if not already enabled
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Allow public read access to companies" ON companies;

-- Create policy to allow public read access to companies table
-- This allows the About page to display company information
CREATE POLICY "Allow public read access to companies"
ON companies
FOR SELECT
TO anon, authenticated
USING (true);

-- Verify the policy was created
SELECT * FROM pg_policies WHERE tablename = 'companies';
