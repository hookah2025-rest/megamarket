-- Создание таблицы для онлайн чата
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  sender TEXT NOT NULL CHECK (sender IN ('user', 'bot', 'operator')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  wmaster_message_id TEXT,
  synced_at TIMESTAMP WITH TIME ZONE
);

-- Включаем Row Level Security
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- Политика: пользователи могут читать только свои сообщения
CREATE POLICY "Users can view their own chat messages"
ON public.chat_messages
FOR SELECT
USING (auth.uid() = user_id);

-- Политика: пользователи могут создавать свои сообщения
CREATE POLICY "Users can create their own chat messages"
ON public.chat_messages
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Политика: service_role может обновлять любые сообщения (для синхронизации с внешней CRM)
CREATE POLICY "Service role can update chat messages"
ON public.chat_messages
FOR UPDATE
USING (true);

-- Создаем индекс для быстрого поиска по user_id
CREATE INDEX idx_chat_messages_user_id ON public.chat_messages(user_id);

-- Создаем индекс для поиска по wmaster_message_id
CREATE INDEX idx_chat_messages_wmaster_id ON public.chat_messages(wmaster_message_id);