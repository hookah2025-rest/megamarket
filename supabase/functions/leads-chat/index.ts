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
      .select("*")
      .eq("api_key", apiKey)
      .eq("is_active", true)
      .single();

    if (apiKeyError || !apiKeyData) {
      return new Response(
        JSON.stringify({ success: false, error: "Invalid or inactive API key" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 },
      );
    }

    // Обновляем счетчик использования
    await supabaseClient.rpc("increment_api_key_usage", { p_api_key: apiKey });

    const body = await req.json();
    const { action, lead_id, message, sender, limit, since } = body;

    console.log("Leads chat request:", JSON.stringify(body, null, 2));

    const normalizeSender = (raw?: string | null): string => {
      if (raw === "bot") return "bot";
      if (raw === "operator") return "operator";
      return "user";
    };

    // SEND - отправка сообщения
    if (action === "send") {
      if (!lead_id || !message) {
        return new Response(
          JSON.stringify({ success: false, error: "Missing required fields: lead_id, message" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 },
        );
      }

      const { data: messageData, error: messageError } = await supabaseClient
        .from("chat_messages")
        .insert({
          user_id: lead_id,
          message,
          sender: normalizeSender(sender),
        })
        .select()
        .single();

      if (messageError) {
        console.error("Error saving message:", messageError);
        return new Response(
          JSON.stringify({ success: false, error: messageError.message }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 },
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          messageId: messageData.id,
          message: "Message sent successfully",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // HISTORY - получение истории чата
    if (action === "history") {
      if (!lead_id) {
        return new Response(
          JSON.stringify({ success: false, error: "Missing required field: lead_id" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 },
        );
      }

      const { data: messages, error: messagesError } = await supabaseClient
        .from("chat_messages")
        .select("*")
        .eq("user_id", lead_id)
        .order("created_at", { ascending: true })
        .limit(limit || 50);

      if (messagesError) {
        console.error("Error fetching messages:", messagesError);
        return new Response(
          JSON.stringify({ success: false, error: messagesError.message }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 },
        );
      }

      return new Response(
        JSON.stringify({ success: true, messages: messages || [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // POLL - получение новых сообщений
    if (action === "poll") {
      if (!lead_id) {
        return new Response(
          JSON.stringify({ success: false, error: "Missing required field: lead_id" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 },
        );
      }

      const sinceTime = since || new Date(Date.now() - 30000).toISOString();

      const { data: messages, error: messagesError } = await supabaseClient
        .from("chat_messages")
        .select("*")
        .eq("user_id", lead_id)
        .gte("created_at", sinceTime)
        .order("created_at", { ascending: true });

      if (messagesError) {
        console.error("Error polling messages:", messagesError);
        return new Response(
          JSON.stringify({ success: false, error: messagesError.message }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 },
        );
      }

      return new Response(
        JSON.stringify({ success: true, messages: messages || [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({ success: false, error: "Invalid action" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 },
    );
  } catch (error: any) {
    console.error("Error in leads-chat function:", error);
    return new Response(
      JSON.stringify({ success: false, error: error?.message || "Unknown error" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 },
    );
  }
});
