import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const COMPANY_ID = 'df842c26-e144-4f99-be0f-a4263c62f6e8';

interface OrderData {
  user_id?: string;
  company_id?: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  items: any[];
  subtotal?: number;
  delivery_cost?: number;
  total: number;
  comment?: string;
  order_number?: string;
  payment_method?: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    const orderData: OrderData = await req.json();
    
    console.log('Saving order to database:', {
      name: orderData.customer_name,
      email: orderData.customer_email,
      total: orderData.total
    });

    const companyId = orderData.company_id || COMPANY_ID;
    
    // Шаг 1: Найти или создать лида по телефону
    let leadId: string | null = null;
    
    if (orderData.customer_phone) {
      // Ищем существующего лида по телефону
      const { data: existingLead } = await supabaseAdmin
        .from('leads')
        .select('id')
        .eq('company_id', companyId)
        .eq('phone', orderData.customer_phone)
        .maybeSingle();
      
      if (existingLead) {
        leadId = existingLead.id;
        console.log('Found existing lead:', leadId);
      } else {
        // Создаем нового лида
        const { data: newLead, error: leadError } = await supabaseAdmin
          .from('leads')
          .insert({
            company_id: companyId,
            user_id: orderData.user_id,
            contact: orderData.customer_name,
            company: orderData.customer_name,
            phone: orderData.customer_phone,
            email: orderData.customer_email,
            address: orderData.customer_address,
            status: 'new',
            priority: 'high',
            source: 'Интернет-магазин',
            value: orderData.total,
          })
          .select('id')
          .single();
        
        if (leadError) {
          console.error('Error creating lead:', leadError);
        } else {
          leadId = newLead.id;
          console.log('Created new lead:', leadId);
        }
      }
    }

    // Шаг 2: Создаем заказ с привязкой к лиду
    const { data, error } = await supabaseAdmin
      .from('orders')
      .insert({
        company_id: companyId,
        user_id: orderData.user_id,
        lead_id: leadId,
        customer_name: orderData.customer_name,
        customer_email: orderData.customer_email,
        customer_phone: orderData.customer_phone,
        customer_address: orderData.customer_address,
        items: orderData.items,
        total: orderData.total,
        order_number: orderData.order_number,
        payment_method: orderData.payment_method || 'card',
        status: 'new',
      })
      .select()
      .single();

    if (error) {
      console.error('Error saving order:', error);
      throw error;
    }

    console.log('Order saved successfully:', data.id);

    return new Response(
      JSON.stringify({ success: true, order: data }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in save-order function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: errorMessage 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
