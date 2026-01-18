-- Обновляем профили проблемных пользователей и создаем лиды
DO $$
DECLARE
  default_company_id uuid := 'df842c26-e144-4f99-be0f-a4263c62f6e8'::uuid;
  company_owner_id uuid;
BEGIN
  -- Получаем owner компании
  SELECT owner_id INTO company_owner_id
  FROM companies
  WHERE id = default_company_id;

  -- Обновляем профиль для ya114@mail.ru
  UPDATE profiles
  SET 
    full_name = 'Тест Тестовый',
    phone = NULL,
    updated_at = now()
  WHERE email = 'ya114@mail.ru';

  -- Создаем лид для ya114@mail.ru если его нет
  INSERT INTO leads (
    company_id,
    user_id,
    contact,
    company,
    email,
    phone,
    status,
    priority,
    source,
    value
  )
  SELECT 
    default_company_id,
    p.user_id,
    'Тест Тестовый',
    'Тест Тестовый',
    'ya114@mail.ru',
    NULL,
    'new',
    'high',
    'Регистрация через SDK',
    0
  FROM profiles p
  WHERE p.email = 'ya114@mail.ru'
    AND NOT EXISTS (
      SELECT 1 FROM leads l WHERE l.user_id = p.user_id
    );

  -- Обновляем профиль для ya77@mail.ru
  UPDATE profiles
  SET 
    full_name = 'Тест Тестовый',
    phone = NULL,
    updated_at = now()
  WHERE email = 'ya77@mail.ru';

  -- Создаем лид для ya77@mail.ru если его нет
  INSERT INTO leads (
    company_id,
    user_id,
    contact,
    company,
    email,
    phone,
    status,
    priority,
    source,
    value
  )
  SELECT 
    default_company_id,
    p.user_id,
    'Тест Тестовый',
    'Тест Тестовый',
    'ya77@mail.ru',
    NULL,
    'new',
    'high',
    'Регистрация через SDK',
    0
  FROM profiles p
  WHERE p.email = 'ya77@mail.ru'
    AND NOT EXISTS (
      SELECT 1 FROM leads l WHERE l.user_id = p.user_id
    );
END $$;