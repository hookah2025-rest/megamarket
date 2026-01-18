import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const paymentData = await req.json();
    console.log('YooMoney callback received:', paymentData);

    // Extract order_id from metadata
    const orderId = paymentData.object?.metadata?.order_id;
    
    if (!orderId) {
      console.error('No order_id in payment metadata');
      return new Response(
        JSON.stringify({ error: 'Order ID not found' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const paymentStatus = paymentData.object?.status;
    console.log('Payment status:', paymentStatus, 'for order:', orderId);

    // Update order status based on payment status
    let newStage = 'unpaid';
    
    if (paymentStatus === 'succeeded') {
      newStage = 'paid';
    } else if (paymentStatus === 'canceled') {
      newStage = 'unpaid';
    }

    console.log('Updating order stage to:', newStage);

    // Update ecommerce_orders
    const { error: orderError } = await supabase
      .from('ecommerce_orders')
      .update({ stage: newStage })
      .eq('id', orderId);

    if (orderError) {
      console.error('Error updating order:', orderError);
      return new Response(
        JSON.stringify({ error: 'Failed to update order' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Order updated successfully');

    return new Response(
      JSON.stringify({ success: true, stage: newStage }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error processing callback:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
