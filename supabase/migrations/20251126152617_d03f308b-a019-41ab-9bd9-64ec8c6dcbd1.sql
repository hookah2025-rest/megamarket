-- Восстанавливаем и исправляем функцию handle_new_user так, чтобы она не падала и не создавала дубликаты
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_full_name text;
BEGIN
  -- Формируем ФИО
  v_full_name := COALESCE(
    TRIM(
      COALESCE(NEW.raw_user_meta_data->>'first_name', '') || ' ' ||
      COALESCE(NEW.raw_user_meta_data->>'last_name', '')
    ),
    NEW.raw_user_meta_data->>'full_name',
    NEW.email
  );

  -- Создаём или обновляем профиль пользователя
  INSERT INTO public.profiles (
    user_id,
    first_name,
    last_name,
    email,
    phone,
    full_name
  )
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'first_name',
    NEW.raw_user_meta_data->>'last_name',
    NEW.email,
    NEW.raw_user_meta_data->>'phone',
    v_full_name
  )
  ON CONFLICT (user_id) DO UPDATE SET
    first_name = COALESCE(EXCLUDED.first_name, profiles.first_name),
    last_name  = COALESCE(EXCLUDED.last_name, profiles.last_name),
    email      = COALESCE(EXCLUDED.email, profiles.email),
    phone      = COALESCE(EXCLUDED.phone, profiles.phone),
    full_name  = COALESCE(EXCLUDED.full_name, profiles.full_name),
    updated_at = now();

  RETURN NEW;
END;
$function$;