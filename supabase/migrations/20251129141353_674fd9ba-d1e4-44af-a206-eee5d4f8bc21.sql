-- Fix RLS policies for orders table
-- This table currently has insecure policies that allow anyone to see all orders

-- Drop existing insecure policies
DROP POLICY IF EXISTS "Allow select orders" ON orders;
DROP POLICY IF EXISTS "Allow insert orders" ON orders;

-- Create secure policies for orders table
-- Users can only view their own orders
CREATE POLICY "Users can view own orders"
ON orders
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Service role can view all orders
CREATE POLICY "Service role can view all orders"
ON orders
FOR SELECT
TO service_role
USING (true);

-- Users can create orders for themselves
CREATE POLICY "Users can create own orders"
ON orders
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- Service role can create orders
CREATE POLICY "Service role can create orders"
ON orders
FOR INSERT
TO service_role
WITH CHECK (true);

-- Company admins can view company orders
CREATE POLICY "Admins can view company orders"
ON orders
FOR SELECT
TO authenticated
USING (
  is_admin() AND company_id IN (
    SELECT company_id FROM profiles WHERE user_id = auth.uid()
  )
);

-- Company admins can update company orders
CREATE POLICY "Admins can update company orders"
ON orders
FOR UPDATE
TO authenticated
USING (
  is_admin() AND company_id IN (
    SELECT company_id FROM profiles WHERE user_id = auth.uid()
  )
)
WITH CHECK (
  is_admin() AND company_id IN (
    SELECT company_id FROM profiles WHERE user_id = auth.uid()
  )
);

-- Service role can update all orders
CREATE POLICY "Service role can update orders"
ON orders
FOR UPDATE
TO service_role
USING (true)
WITH CHECK (true);