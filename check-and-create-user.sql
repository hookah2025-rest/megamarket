-- Проверка существует ли пользователь ya77@mail.ru
-- Выполните через SQL Editor в Supabase Dashboard

-- 1. Проверка в auth.users
SELECT id, email, created_at, email_confirmed_at
FROM auth.users
WHERE email = 'ya77@mail.ru';

-- 2. Проверка в profiles (используем все возможные колонки)
SELECT *
FROM profiles
WHERE id IN (SELECT id FROM auth.users WHERE email = 'ya77@mail.ru');

-- Если пользователя НЕТ в auth.users, его нужно создать через:
-- 1. Supabase Dashboard -> Authentication -> Users -> "Invite User" или "Add User"
--    Email: ya77@mail.ru
--    Password: 13.@dmin
--    Auto Confirm User: ДА (включите эту опцию!)

-- 3. После создания пользователя, проверьте что создался профиль:
SELECT *
FROM profiles
WHERE id = (SELECT id FROM auth.users WHERE email = 'ya77@mail.ru');

-- Если профиля нет, создайте его вручную:
-- INSERT INTO profiles (id)
-- VALUES (
--   (SELECT id FROM auth.users WHERE email = 'ya77@mail.ru')
-- );

-- Если нужно добавить full_name и phone (если эти колонки существуют):
-- UPDATE profiles 
-- SET full_name = 'Имя пользователя', phone = '+7...'
-- WHERE id = (SELECT id FROM auth.users WHERE email = 'ya77@mail.ru');
