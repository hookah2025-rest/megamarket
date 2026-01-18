-- Add ecommerce_order_id column to deliveries table for direct link to ecommerce orders
ALTER TABLE deliveries 
ADD COLUMN IF NOT EXISTS ecommerce_order_id uuid REFERENCES ecommerce_orders(id) ON DELETE CASCADE;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_deliveries_ecommerce_order_id ON deliveries(ecommerce_order_id);

-- Add comment
COMMENT ON COLUMN deliveries.ecommerce_order_id IS 'Direct reference to ecommerce order for easier querying';