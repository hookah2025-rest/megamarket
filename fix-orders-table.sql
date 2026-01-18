-- Добавляем недостающую колонку wmaster_lead_id в таблицу orders
-- Выполните этот SQL в Supabase Dashboard → SQL Editor

ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS wmaster_lead_id text;

-- Создаем индекс для быстрого поиска
CREATE INDEX IF NOT EXISTS idx_orders_wmaster_lead_id 
ON orders(wmaster_lead_id);

-- Проверяем структуру таблицы
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'orders'
ORDER BY ordinal_position;
