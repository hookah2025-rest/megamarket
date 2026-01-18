-- Add lead_id column to orders table to link orders with CRM leads
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS lead_id uuid REFERENCES public.leads(id) ON DELETE SET NULL;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_orders_lead_id ON public.orders(lead_id);

-- Add comment
COMMENT ON COLUMN public.orders.lead_id IS 'Reference to CRM lead for customer management';
