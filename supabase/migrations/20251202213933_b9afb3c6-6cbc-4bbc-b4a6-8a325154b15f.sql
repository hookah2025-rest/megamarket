-- Add RLS policy for users to view their own ecommerce orders by user_id
CREATE POLICY "Users can view their own orders by user_id" 
ON public.ecommerce_orders 
FOR SELECT 
USING (user_id = auth.uid());