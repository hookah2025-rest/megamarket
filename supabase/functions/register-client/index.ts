import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-api-key",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    // Проверка API ключа
    const apiKey = req.headers.get("x-api-key");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing API key" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 },
      );
    }

    // Валидация API ключа через таблицу api_keys
    const { data: apiKeyData, error: apiKeyError } = await supabaseClient
      .from("api_keys")
      .select("*, company_id")
      .eq("api_key", apiKey)
      .eq("is_active", true)
      .single();

    if (apiKeyError || !apiKeyData) {
      return new Response(
        JSON.stringify({ success: false, error: "Invalid or inactive API key" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 },
      );
    }

    const companyId = apiKeyData.company_id;
    console.log("Using company_id from API key:", companyId);

    const body = await req.json();
    const { email, password, firstName, lastName, phone, company, address, city, country, description } = body;

    console.log("Register client request:", { email, firstName, lastName });

    // Валидация обязательных полей
    if (!email || !password || !firstName || !lastName) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing required fields: email, password, firstName, lastName" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 },
      );
    }

    let userId: string;
    let isNewUser = false;

    // Пытаемся создать нового пользователя
    const { data: authData, error: authError } = await supabaseClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Автоматически подтверждаем email
      user_metadata: {
        first_name: firstName,
        last_name: lastName,
        phone: phone || null,
      },
    });

    if (authError) {
      console.error("Auth error:", authError);
      
      // Если пользователь уже существует, получаем его данные
      if (authError.message.includes("already registered") || authError.code === "email_exists") {
        console.log("User already exists, fetching user data...");
        
        // Получаем данные существующего пользователя
        const { data: existingUsers } = await supabaseClient.auth.admin.listUsers();
        const existingUser = existingUsers?.users?.find(u => u.email === email);
        
        if (!existingUser) {
          return new Response(
            JSON.stringify({ 
              success: false, 
              error: "Ошибка при получении данных существующего пользователя"
            }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 },
          );
        }
        
        userId = existingUser.id;
        console.log("Found existing user:", userId);
        
        // Проверяем, есть ли уже лид для этого пользователя
        const { data: existingLead, error: leadCheckError } = await supabaseClient
          .from("leads")
          .select("id")
          .eq("user_id", userId)
          .maybeSingle();

        if (leadCheckError) {
          console.error("Error checking for existing lead:", leadCheckError);
        }

        if (existingLead) {
          // Пользователь и лид уже существуют
          return new Response(
            JSON.stringify({ 
              success: false, 
              error: "Этот email уже зарегистрирован. Попробуйте войти.",
              alreadyExists: true
            }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 },
          );
        }
      } else {
        // Другая ошибка аутентификации
        return new Response(
          JSON.stringify({ success: false, error: "Ошибка создания пользователя: " + authError.message }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 },
        );
      }
    } else {
      if (!authData.user) {
        return new Response(
          JSON.stringify({ success: false, error: "Failed to create user" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 },
        );
      }
      
      userId = authData.user.id;
      isNewUser = true;
      console.log("New user created:", userId);
    }
    // Создание лида с company_id из API ключа
    const { data: leadData, error: leadError } = await supabaseClient
      .from("leads")
      .insert({
        user_id: userId,
        contact: `${firstName} ${lastName}`,
        company: company || `${firstName} ${lastName}`,
        company_id: companyId, // Используем company_id из API ключа
        email: email,
        phone: phone || null,
        address: address || null,
        city: city || null,
        country: country || null,
        description: description || "Регистрация через веб-приложение",
        status: "new",
        source: "Интернет-магазин", // Источник лида
      })
      .select()
      .single();

    console.log("Lead insert result:", { success: !!leadData, error: leadError, company_id: companyId });

    if (leadError) {
      console.error("Lead creation error:", leadError);

      // Если это новый пользователь и не удалось создать лид, удаляем пользователя
      if (isNewUser) {
        console.log("Deleting user due to lead creation failure...");
        try {
          await supabaseClient.auth.admin.deleteUser(userId);
        } catch (deleteError) {
          console.error("Failed to delete user:", deleteError);
        }
      }

      return new Response(
        JSON.stringify({ success: false, error: "Failed to create lead: " + leadError.message }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 },
      );
    }

    console.log("Lead created:", leadData.id);

    // Обновляем профиль пользователя с company_id и lead_id
    // Используем upsert чтобы создать профиль если триггер ещё не сработал
    // или обновить если профиль уже существует
    const { error: profileError } = await supabaseClient
      .from("profiles")
      .upsert({
        user_id: userId,
        company_id: companyId,
        lead_id: leadData.id,
        first_name: firstName,
        last_name: lastName,
        phone: phone || null,
        email: email,
      }, {
        onConflict: 'user_id'
      });

    if (profileError) {
      console.error("Profile update error:", profileError);
      return new Response(
        JSON.stringify({ success: false, error: "Ошибка создания профиля: " + profileError.message }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 },
      );
    } else {
      console.log("Profile updated with company_id:", companyId);
    }

    // Добавляем роль 'client' для нового пользователя
    const { error: roleError } = await supabaseClient
      .from("user_roles")
      .insert({
        user_id: userId,
        role: "client",
      });

    if (roleError) {
      console.error("Role assignment error:", roleError);
      // Не прерываем выполнение, но логируем ошибку
    } else {
      console.log("Client role assigned to user:", userId);
    }

    // Обновляем счетчик использования API ключа
    await supabaseClient.rpc("increment_api_key_usage", { p_api_key: apiKey });

    return new Response(
      JSON.stringify({
        success: true,
        message: isNewUser ? "Client registered successfully" : "Lead created for existing user",
        data: {
          user_id: userId,
          lead_id: leadData.id,
          email: email,
        },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error: any) {
    console.error("Error in register-client function:", error);
    return new Response(
      JSON.stringify({ success: false, error: error?.message || "Unknown error" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 },
    );
  }
});
