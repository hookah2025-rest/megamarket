-- SQL для создания таблиц orders, deliveries и delivery_types
-- Выполните этот файл через SQL Editor в Supabase

-- Таблица типов доставки
CREATE TABLE IF NOT EXISTS delivery_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  cost numeric DEFAULT 0,
  delivery_time text,
  is_active boolean DEFAULT true,
  wmaster_id text UNIQUE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Таблица заказов
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id),
  customer_name text NOT NULL,
  customer_email text,
  customer_phone text,
  customer_address text,
  items jsonb NOT NULL,
  subtotal numeric NOT NULL DEFAULT 0,
  delivery_cost numeric DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  status text DEFAULT 'new',
  comment text,
  wmaster_lead_id text,
  order_number text,
  payment_method text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Таблица доставок
CREATE TABLE IF NOT EXISTS deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id),
  delivery_type_id uuid REFERENCES delivery_types(id),
  recipient_name text NOT NULL,
  recipient_phone text NOT NULL,
  address text NOT NULL,
  delivery_date date,
  delivery_time text,
  delivery_type text,
  cost numeric DEFAULT 0,
  status text DEFAULT 'pending',
  notes text,
  wmaster_delivery_id text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Включаем RLS
ALTER TABLE delivery_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE deliveries ENABLE ROW LEVEL SECURITY;

-- Политики для delivery_types (все могут читать активные типы)
CREATE POLICY "Public read active delivery types"
  ON delivery_types FOR SELECT
  USING (is_active = true);

CREATE POLICY "Company owners manage delivery types"
  ON delivery_types FOR ALL
  USING (
    company_id IN (
      SELECT id FROM companies WHERE owner_id = auth.uid()
    )
  );

-- Политики для orders
CREATE POLICY "Users view own orders"
  ON orders FOR SELECT
  USING (
    user_id = auth.uid() 
    OR company_id IN (
      SELECT id FROM companies WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users create orders"
  ON orders FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Company owners update orders"
  ON orders FOR UPDATE
  USING (
    company_id IN (
      SELECT id FROM companies WHERE owner_id = auth.uid()
    )
  );

-- Политики для deliveries
CREATE POLICY "Users view own deliveries"
  ON deliveries FOR SELECT
  USING (
    user_id = auth.uid() 
    OR company_id IN (
      SELECT id FROM companies WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "Company owners manage deliveries"
  ON deliveries FOR ALL
  USING (
    company_id IN (
      SELECT id FROM companies WHERE owner_id = auth.uid()
    )
  );

-- Функция обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Триггеры для updated_at
DROP TRIGGER IF EXISTS update_delivery_types_updated_at ON delivery_types;
CREATE TRIGGER update_delivery_types_updated_at
  BEFORE UPDATE ON delivery_types
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_orders_updated_at ON orders;
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_deliveries_updated_at ON deliveries;
CREATE TRIGGER update_deliveries_updated_at
  BEFORE UPDATE ON deliveries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Индексы
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_company_id ON orders(company_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_wmaster_lead_id ON orders(wmaster_lead_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_order_id ON deliveries(order_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_user_id ON deliveries(user_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_company_id ON deliveries(company_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON deliveries(status);
CREATE INDEX IF NOT EXISTS idx_deliveries_wmaster_id ON deliveries(wmaster_delivery_id);
CREATE INDEX IF NOT EXISTS idx_delivery_types_company_id ON delivery_types(company_id);
CREATE INDEX IF NOT EXISTS idx_delivery_types_active ON delivery_types(is_active) WHERE is_active = true;
