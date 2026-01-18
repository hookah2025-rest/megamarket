-- Добавляем политику для публичной регистрации через API
-- Позволяет создавать лиды через service role с company_id
CREATE POLICY "API can create company leads"
ON public.leads
FOR INSERT
WITH CHECK (
  -- Лид должен иметь company_id (не NULL)
  company_id IS NOT NULL
);