import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

const WMASTER_API_KEY = Deno.env.get('WMASTER_API_KEY');
const WMASTER_API_URL = Deno.env.get('WMASTER_API_URL');
const COMPANY_ID = 'df842c26-e144-4f99-be0f-a4263c62f6e8';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface DeliveryData {
  order_id?: string;
  sale_id?: string;
  delivery_method_id?: string;
  delivery_address: string;
  delivery_cost: number;
  customer_name: string;
  customer_phone: string;
  comment?: string;
  company_id?: string;
  delivery_date?: string;
  delivery_time?: string;
  delivery_type?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!WMASTER_API_KEY || !WMASTER_API_URL) {
      console.error('Missing WMaster API configuration');
      return new Response(
        JSON.stringify({ 
          error: 'WMaster API не настроен. Проверьте переменные окружения.' 
        }), 
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const deliveryData: DeliveryData = await req.json();
    
    console.log('Creating delivery locally and in CRM:', {
      order_id: deliveryData.order_id,
      delivery_method_id: deliveryData.delivery_method_id,
      company_id: deliveryData.company_id || COMPANY_ID
    });

    // Сохраняем локально в БД
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: localDelivery, error: localError } = await supabaseAdmin
      .from('deliveries')
      .insert({
        company_id: deliveryData.company_id || COMPANY_ID,
        order_id: deliveryData.order_id,
        recipient_name: deliveryData.customer_name,
        recipient_phone: deliveryData.customer_phone,
        address: deliveryData.delivery_address,
        delivery_date: deliveryData.delivery_date,
        delivery_time: deliveryData.delivery_time,
        delivery_type: deliveryData.delivery_type || 'standard',
        cost: deliveryData.delivery_cost || 0,
        status: 'pending',
        notes: deliveryData.comment,
      })
      .select()
      .single();

    if (localError) {
      console.error('Error saving delivery locally:', localError);
      // Продолжаем выполнение, даже если локальное сохранение не удалось
    } else {
      console.log('Delivery saved locally:', localDelivery?.id);
    }

    // Отправляем в WMaster CRM
    const companyId = deliveryData.company_id || COMPANY_ID;
    const response = await fetch(`${WMASTER_API_URL}/deliveries?companyId=${companyId}`, {
      method: 'POST',
      headers: {
        'x-api-key': WMASTER_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sale_id: deliveryData.sale_id,
        delivery_method_id: deliveryData.delivery_method_id,
        address: deliveryData.delivery_address,
        cost: deliveryData.delivery_cost,
        recipient_name: deliveryData.customer_name,
        recipient_phone: deliveryData.customer_phone,
        comment: deliveryData.comment,
        status: 'pending'
      }),
    });

    if (!response.ok) {
      console.error('WMaster API error:', response.status, response.statusText);
      const errorText = await response.text();
      console.error('Error response:', errorText);
      return new Response(
        JSON.stringify({ 
          error: `Ошибка создания доставки: ${response.status}`,
          details: errorText
        }), 
        {
          status: response.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const data = await response.json();
    console.log('Delivery created successfully in CRM:', data);

    return new Response(
      JSON.stringify({ success: true, delivery: data }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in create-delivery function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ 
        error: 'Ошибка создания доставки',
        details: errorMessage 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
