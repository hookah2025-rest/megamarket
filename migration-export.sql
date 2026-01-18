-- Full database schema export for migration
-- Project ID: feyfkxcjtapxujqwtxuj -> beydaruokdehcicvxpgs

-- =====================================================
-- 1. CREATE TABLES
-- =====================================================

-- Table: profiles
CREATE TABLE public.profiles (
  id uuid NOT NULL PRIMARY KEY,
  full_name text,
  phone text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Table: chat_messages
CREATE TABLE public.chat_messages (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message text NOT NULL,
  sender text NOT NULL,
  user_id uuid,
  phone text,
  email text,
  wmaster_message_id text,
  created_at timestamp with time zone DEFAULT now(),
  synced_at timestamp with time zone DEFAULT now()
);

-- Table: leads
CREATE TABLE public.leads (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address text,
  comment text,
  status text DEFAULT 'new'::text,
  items jsonb NOT NULL,
  total numeric NOT NULL,
  company_id uuid NOT NULL DEFAULT 'df842c26-e144-4f99-be0f-a4263c62f6e8'::uuid,
  created_at timestamp with time zone DEFAULT now()
);

-- =====================================================
-- 2. ENABLE ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 3. CREATE FUNCTIONS
-- =====================================================

-- Function: update_updated_at_column
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Function: handle_new_user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'phone'
  );
  RETURN new;
END;
$$;

-- Function: trigger_sync_chat_message
-- IMPORTANT: Update the URL and Authorization token to your new project
CREATE OR REPLACE FUNCTION public.trigger_sync_chat_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  request_id bigint;
BEGIN
  -- UPDATE THIS URL TO YOUR NEW PROJECT ID
  SELECT extensions.http_post(
    'https://beydaruokdehcicvxpgs.supabase.co/functions/v1/sync-chat-messages'::text,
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
      -- UPDATE THIS TOKEN TO YOUR NEW ANON KEY
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJleWRhcnVva2RlaGNpY3Z4cGdzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg2MTkwOTIsImV4cCI6MjA3NDE5NTA5Mn0.MrT4wfH67MWPldahfcolLmJmMAj1ZJVcYm0KhoOFxMk'
    )
  ) INTO request_id;

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Failed to sync message to CRM: %', SQLERRM;
    RETURN NEW;
END;
$$;

-- =====================================================
-- 4. CREATE TRIGGERS
-- =====================================================

-- Trigger: on_auth_user_created
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Trigger: update_profiles_updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger: trigger_sync_chat_message_on_insert
CREATE TRIGGER trigger_sync_chat_message_on_insert
  AFTER INSERT ON public.chat_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_sync_chat_message();

-- =====================================================
-- 5. CREATE RLS POLICIES
-- =====================================================

-- Policies for profiles table
CREATE POLICY "Users can view own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- Policies for chat_messages table
CREATE POLICY "Users can view own messages"
  ON public.chat_messages
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own messages"
  ON public.chat_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policies for leads table
CREATE POLICY "Users can view all leads"
  ON public.leads
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Enable insert for all users"
  ON public.leads
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- =====================================================
-- 6. ENABLE REALTIME (if needed)
-- =====================================================

-- Uncomment if you need realtime for these tables:
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.leads;
