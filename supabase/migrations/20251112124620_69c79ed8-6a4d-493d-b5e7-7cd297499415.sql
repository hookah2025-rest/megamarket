-- Add company_id column to leads table
ALTER TABLE public.leads 
ADD COLUMN IF NOT EXISTS company_id UUID NOT NULL DEFAULT 'df842c26-e144-4f99-be0f-a4263c62f6e8'::uuid;

-- Create index for faster queries by company
CREATE INDEX IF NOT EXISTS idx_leads_company_id ON public.leads(company_id);