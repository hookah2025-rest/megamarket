import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const body = await req.json();
    const { action, companyId, conversationId, name, phone, message, limit } = body;

    console.log("Web chat request:", JSON.stringify(body, null, 2));

    // START - создание нового чата
    if (action === "start") {
      if (!companyId || !name || !phone || !message) {
        return new Response(
          JSON.stringify({ success: false, error: "Missing required fields" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 },
        );
      }

      // Для авторизованных пользователей используем переданный conversationId (id пользователя),
      // для неавторизованных — phone как идентификатор диалога
      const newConversationId = conversationId || phone.replace(/\D/g, "");

      const { data: messageData, error: messageError } = await supabaseClient
        .from("direct_messages")
        .insert({
          company_id: companyId,
          conversation_id: newConversationId,
          platform: "webchat",
          content: message,
          is_outgoing: true,
          sender_name: name,
          sender_phone: phone,
          sent_at: new Date().toISOString(),
          external_message_id: `webchat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        })
        .select()
        .single();

      if (messageError) {
        console.error("Error saving start message:", messageError);
        return new Response(
          JSON.stringify({ success: false, error: messageError.message }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 },
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          conversationId: newConversationId,
          messageId: messageData.id,
          message: "Chat started successfully",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // SEND - отправка сообщения в существующий чат
    if (action === "send") {
      if (!companyId || !conversationId || !message) {
        return new Response(
          JSON.stringify({ success: false, error: "Missing required fields" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 },
        );
      }

      const { data: messageData, error: messageError } = await supabaseClient
        .from("direct_messages")
        .insert({
          company_id: companyId,
          conversation_id: conversationId,
          platform: "webchat",
          content: message,
          is_outgoing: true,
          sender_name: name || "Пользователь",
          sender_phone: phone || null,
          sent_at: new Date().toISOString(),
          external_message_id: `webchat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        })
        .select()
        .single();

      if (messageError) {
        console.error("Error saving send message:", messageError);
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
      if (!companyId || !conversationId) {
        return new Response(
          JSON.stringify({ success: false, error: "Missing required fields" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 },
        );
      }

      const { data: messages, error: messagesError } = await supabaseClient
        .from("direct_messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .eq("platform", "webchat")
        .order("sent_at", { ascending: true })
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

    // POLL - получение новых сообщений от бота
    if (action === "poll") {
      if (!companyId || !conversationId) {
        return new Response(
          JSON.stringify({ success: false, error: "Missing required fields" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 },
        );
      }

      const thirtySecondsAgo = new Date(Date.now() - 30000).toISOString();

      const { data: messages, error: messagesError } = await supabaseClient
        .from("direct_messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .eq("platform", "webchat")
        .eq("is_outgoing", false)
        .gte("sent_at", thirtySecondsAgo)
        .order("sent_at", { ascending: true });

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
    console.error("Error in web-chat function:", error);
    return new Response(
      JSON.stringify({ success: false, error: error?.message || "Unknown error" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 },
    );
  }
});
