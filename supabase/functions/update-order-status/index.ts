import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-api-key",
};

serve(async (req) => {
  console.log("=== UPDATE ORDER STATUS REQUEST ===");
  console.log("Method:", req.method);
  console.log("URL:", req.url);
  
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    console.log("Handling CORS preflight");
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify API key
    const apiKey = req.headers.get("x-api-key");
    const expectedApiKey = "crm_04e623d60a1b2843a078b86e9cff42856b8f9584acd715805620571e6a1ffc36";
    
    console.log("API Key present:", !!apiKey);
    
    if (!apiKey || apiKey !== expectedApiKey) {
      console.error("Unauthorized: Invalid or missing API key");
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const url = new URL(req.url);
    console.log("Pathname:", url.pathname);

    // Разрешаем только POST-запросы, путь не проверяем
    if (req.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Invalid endpoint or method" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const { order_id, status } = body ?? {};
    
    console.log("Order ID:", order_id);
    console.log("New status:", status);

    if (!order_id || !status) {
      return new Response(
        JSON.stringify({ error: "order_id and status are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    const supabaseClient = createClient(supabaseUrl, serviceKey);

    const { data, error } = await supabaseClient
      .from("ecommerce_orders")
      .update({ stage: status, updated_at: new Date().toISOString() })
      .eq("id", order_id)
      .select()
      .single();

    if (error) {
      console.error("Error updating order status:", error);
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Order status updated successfully:", data);

    // If status is rejected, also update delivery status to cancelled
    if (status === 'rejected') {
      console.log("Updating delivery status to cancelled...");
      const { error: deliveryError } = await supabaseClient
        .from("deliveries")
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq("ecommerce_order_id", order_id);

      if (deliveryError) {
        console.error("Error updating delivery status:", deliveryError);
        // Don't fail the request if delivery update fails
      } else {
        console.log("Delivery status updated successfully");
      }
    }

    return new Response(
      JSON.stringify({ success: true, data }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    console.error("Unhandled error in update-order-status function:", err);
    return new Response(
      JSON.stringify({ error: "Internal server error", details: err?.message ?? "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
