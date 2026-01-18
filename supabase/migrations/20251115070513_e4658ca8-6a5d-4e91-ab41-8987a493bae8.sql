-- Включаем расширения для HTTP запросов
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS http WITH SCHEMA extensions;

-- Создаем функцию для автоматической синхронизации сообщений с внешней CRM
CREATE OR REPLACE FUNCTION public.trigger_sync_chat_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  request_id bigint;
BEGIN
  -- Отправляем HTTP запрос в edge function для синхронизации с внешней CRM
  -- Используем pg_net для асинхронного вызова
  SELECT extensions.http_post(
    'https://feyfkxcjtapxujqwtxuj.supabase.co/functions/v1/sync-chat-messages'::text,
    jsonb_build_object(
      'message', NEW.message,
      'sender', NEW.sender,
      'userId', NEW.user_id,
      'phone', NEW.phone,
      'email', NEW.email,
      'wmasterMessageId', NEW.wmaster_message_id
    ),
    jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZleWZreGNqdGFweHVqcXd0eHVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI5Mzc3OTcsImV4cCI6MjA3ODUxMzc5N30.l1eOxzW9a4GjJJr9Kgv9kTmslP2FpiC47nQsskRATC8'
    )
  ) INTO request_id;

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Логируем ошибку, но не прерываем INSERT
    RAISE WARNING 'Failed to sync message to CRM: %', SQLERRM;
    RETURN NEW;
END;
$$;

-- Создаем триггер для автоматической синхронизации при INSERT новых сообщений
DROP TRIGGER IF EXISTS on_chat_message_insert ON public.chat_messages;
CREATE TRIGGER on_chat_message_insert
  AFTER INSERT ON public.chat_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_sync_chat_message();