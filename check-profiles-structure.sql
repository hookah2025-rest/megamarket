-- Проверка структуры таблицы profiles
-- Выполните через SQL Editor в Supabase Dashboard

-- Показать все колонки таблицы profiles
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'profiles'
ORDER BY ordinal_position;

-- Показать первые 5 записей из profiles
SELECT * FROM profiles LIMIT 5;
