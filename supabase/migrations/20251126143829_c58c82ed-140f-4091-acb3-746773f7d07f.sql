-- Add lead_id column to profiles table to link users with CRM leads
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS lead_id uuid REFERENCES public.leads(id) ON DELETE SET NULL;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_profiles_lead_id ON public.profiles(lead_id);

-- Add comment
COMMENT ON COLUMN public.profiles.lead_id IS 'Reference to CRM lead for customer management';

-- Update handle_new_user trigger to automatically create lead when user registers
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  user_count INTEGER;
  new_user_role app_role := 'client'::app_role;
  user_type TEXT;
  new_company_id UUID;
  provided_company_id UUID;
  trial_plan_id UUID;
  new_lead_id UUID;
  company_owner_id UUID;
  user_phone TEXT;
  user_first_name TEXT;
  user_last_name TEXT;
BEGIN
  user_type := NEW.raw_user_meta_data ->> 'user_type';
  provided_company_id := (NEW.raw_user_meta_data ->> 'company_id')::uuid;
  user_phone := NEW.raw_user_meta_data ->> 'phone';
  user_first_name := NEW.raw_user_meta_data ->> 'first_name';
  user_last_name := NEW.raw_user_meta_data ->> 'last_name';
  
  SELECT COUNT(*) INTO user_count FROM public.user_roles;
  
  -- First user becomes super admin
  IF user_count = 0 THEN
    new_user_role := 'super_admin'::app_role;
    
    INSERT INTO public.profiles (user_id, first_name, last_name, email, telegram_id)
    VALUES (
      NEW.id, 
      user_first_name, 
      user_last_name, 
      NEW.email,
      NEW.raw_user_meta_data ->> 'telegram_id'
    );
    
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, new_user_role);
    
    RETURN NEW;
  END IF;
  
  -- Get trial plan ID
  SELECT id INTO trial_plan_id 
  FROM public.subscription_plans 
  WHERE billing_period = 'trial' 
  LIMIT 1;
  
  -- Company owner registration via edge function (company_id provided)
  IF user_type = 'company_owner' AND provided_company_id IS NOT NULL THEN
    -- Create profile with provided company_id
    INSERT INTO public.profiles (user_id, first_name, last_name, email, company_id, telegram_id)
    VALUES (
      NEW.id, 
      user_first_name, 
      user_last_name, 
      NEW.email, 
      provided_company_id,
      NEW.raw_user_meta_data ->> 'telegram_id'
    );
    
    -- Assign admin role
    new_user_role := 'admin'::app_role;
    
  -- Company owner registration via regular signup (no company_id provided)
  ELSIF user_type = 'company_owner' THEN
    -- Create company
    INSERT INTO public.companies (name, owner_id, is_active)
    VALUES (COALESCE(NEW.raw_user_meta_data ->> 'company_name', 'Моя компания'), NEW.id, true)
    RETURNING id INTO new_company_id;
    
    -- Create profile with company and telegram_id
    INSERT INTO public.profiles (user_id, first_name, last_name, email, company_id, telegram_id)
    VALUES (
      NEW.id, 
      user_first_name, 
      user_last_name, 
      NEW.email, 
      new_company_id,
      NEW.raw_user_meta_data ->> 'telegram_id'
    );
    
    -- Assign admin role
    new_user_role := 'admin'::app_role;
    
    -- Create trial subscription if trial plan exists
    IF trial_plan_id IS NOT NULL THEN
      INSERT INTO public.company_subscriptions (
        company_id, 
        plan_id, 
        status, 
        trial_ends_at,
        subscription_starts_at
      )
      VALUES (
        new_company_id,
        trial_plan_id,
        'active',
        now() + INTERVAL '14 days',
        now()
      );
    END IF;
  ELSE
    -- Regular client registration - create lead and link to user
    -- Get the default company (for e-commerce customers)
    SELECT id, owner_id INTO new_company_id, company_owner_id
    FROM public.companies 
    WHERE id = 'df842c26-e144-4f99-be0f-a4263c62f6e8'::uuid
    LIMIT 1;
    
    -- Create lead for new customer
    IF new_company_id IS NOT NULL THEN
      INSERT INTO public.leads (
        company_id,
        user_id,
        contact,
        company,
        phone,
        email,
        status,
        priority,
        source,
        value
      )
      VALUES (
        new_company_id,
        COALESCE(company_owner_id, NEW.id),
        COALESCE(user_first_name || ' ' || user_last_name, NEW.email, 'Клиент'),
        COALESCE(user_first_name || ' ' || user_last_name, 'Клиент'),
        user_phone,
        NEW.email,
        'new',
        'high',
        'Регистрация в магазине',
        0
      )
      RETURNING id INTO new_lead_id;
      
      -- Create profile with lead_id
      INSERT INTO public.profiles (user_id, first_name, last_name, email, telegram_id, lead_id)
      VALUES (
        NEW.id, 
        user_first_name, 
        user_last_name, 
        NEW.email,
        NEW.raw_user_meta_data ->> 'telegram_id',
        new_lead_id
      );
    ELSE
      -- Fallback: create profile without lead if company not found
      INSERT INTO public.profiles (user_id, first_name, last_name, email, telegram_id)
      VALUES (
        NEW.id, 
        user_first_name, 
        user_last_name, 
        NEW.email,
        NEW.raw_user_meta_data ->> 'telegram_id'
      );
    END IF;
    
    new_user_role := 'client'::app_role;
  END IF;
  
  -- Assign role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, new_user_role);
  
  RETURN NEW;
END;
$$;