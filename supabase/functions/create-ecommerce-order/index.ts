import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-api-key',
};

interface OrderItem {
  product_id: string;
  quantity: number;
  price: number;
  warehouse_id?: string;
}

interface DeliveryData {
  delivery_date?: string;
  delivery_time?: string;
  delivery_type?: string;
  cost?: number;
  notes?: string;
}

interface OrderData {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_address?: string;
  customer_city?: string;
  customer_country?: string;
  customer_postal_code?: string;
  warehouse_id: string;
  items: OrderItem[];
  payment_method: string;
  order_notes?: string;
  lead_id?: string;
  user_id?: string;
  sale_stage?: string; // Добавляем поле для статуса продажи
  delivery?: DeliveryData;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Validate API key
    const apiKey = req.headers.get('x-api-key');
    if (!apiKey) {
      return new Response(
        JSON.stringify({ success: false, error: 'API key is required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify API key
    const { data: apiKeyData, error: apiKeyError } = await supabase
      .from('api_keys')
      .select('*')
      .eq('api_key', apiKey)
      .eq('is_active', true)
      .single();

    if (apiKeyError || !apiKeyData) {
      console.error('Invalid API key:', apiKey);
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid or inactive API key' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const companyId = apiKeyData.company_id;
    console.log('API key validated for company:', companyId);

    // Parse request body
    const orderData: OrderData = await req.json();
    console.log('Order data received:', JSON.stringify(orderData, null, 2));

    // Validate required fields
    if (!orderData.customer_name || !orderData.customer_email || !orderData.customer_phone) {
      return new Response(
        JSON.stringify({ success: false, error: 'Customer name, email, and phone are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get warehouse_id - if not provided, use first available warehouse
    let warehouseId = orderData.warehouse_id;
    if (!warehouseId) {
      console.log('No warehouse_id provided, fetching first available warehouse');
      const { data: warehouses } = await supabase
        .from('warehouses')
        .select('id')
        .limit(1)
        .single();
      
      if (!warehouses) {
        return new Response(
          JSON.stringify({ success: false, error: 'No warehouse available' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      warehouseId = warehouses.id;
      console.log('Using warehouse:', warehouseId);
    }

    if (!orderData.items || orderData.items.length === 0) {
      return new Response(
        JSON.stringify({ success: false, error: 'Order must contain at least one item' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!orderData.payment_method) {
      return new Response(
        JSON.stringify({ success: false, error: 'Payment method is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check stock availability and find warehouse with available stock
    const itemsWithWarehouses: Array<OrderItem & { final_warehouse_id: string }> = [];
    
    for (const item of orderData.items) {
      let finalWarehouseId = item.warehouse_id || warehouseId;
      let availableStock = 0;

      // Check if product exists
      const { data: product, error: productError } = await supabase
        .from('products')
        .select('id, company_id')
        .eq('id', item.product_id)
        .single();

      if (productError || !product) {
        console.error('Error fetching product:', productError);
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: `Product ${item.product_id} not found` 
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // First try: check stock on specified warehouse
      const { data: warehouseStock, error: stockError } = await supabase
        .rpc('get_product_stock_by_warehouse', { 
          p_product_id: item.product_id,
          p_warehouse_id: finalWarehouseId 
        });

      if (stockError) {
        console.error('Error checking warehouse stock:', stockError);
      }

      availableStock = (warehouseStock ?? 0) as number;
      
      console.log('Stock check on specified warehouse:', {
        product_id: item.product_id,
        warehouse_id: finalWarehouseId,
        availableStock,
        required: item.quantity,
      });

      // If not enough stock on specified warehouse, search all company warehouses
      if (availableStock < item.quantity) {
        console.log('Not enough stock on specified warehouse, searching all warehouses...');
        
        const { data: allStocks, error: allStocksError } = await supabase
          .rpc('get_product_stock_all_warehouses', { 
            p_product_id: item.product_id
          });

        if (allStocksError) {
          console.error('Error checking all warehouses:', allStocksError);
        } else if (allStocks && allStocks.length > 0) {
          // Find warehouse with sufficient stock
          const warehouseWithStock = allStocks.find((w: any) => w.quantity >= item.quantity);
          
          if (warehouseWithStock) {
            finalWarehouseId = warehouseWithStock.warehouse_id;
            availableStock = warehouseWithStock.quantity;
            console.log('Found stock on different warehouse:', {
              warehouse_id: finalWarehouseId,
              availableStock,
            });
          } else {
            console.log('No warehouse has sufficient stock. Available stocks:', allStocks);
          }
        }
      }
      
      // Final stock check
      if (availableStock < item.quantity) {
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: `Insufficient stock for product ${item.product_id}. Available: ${availableStock}, Required: ${item.quantity}` 
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Store item with its final warehouse
      itemsWithWarehouses.push({
        ...item,
        final_warehouse_id: finalWarehouseId
      });
    }

    // Calculate total
    const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shippingCost = orderData.delivery?.cost || 0;
    const total = subtotal + shippingCost;
    
    console.log('Calculation details:', {
      subtotal,
      shippingCost,
      total,
      delivery: orderData.delivery,
      cost_raw: orderData.delivery?.cost
    });

    // Generate order number
    const orderNumber = `ORD-${Date.now()}`;

    // Find or create lead
    let leadId = orderData.lead_id;
    
    if (!leadId) {
      // Try to find existing lead by email
      const { data: existingLead } = await supabase
        .from('leads')
        .select('id')
        .eq('company_id', companyId)
        .eq('email', orderData.customer_email)
        .single();

      if (existingLead) {
        leadId = existingLead.id;
        console.log('Found existing lead:', leadId);
      } else {
        // Create new lead
        const { data: newLead, error: leadError } = await supabase
          .from('leads')
          .insert({
            company_id: companyId,
            user_id: orderData.user_id || apiKeyData.created_by,
            contact: orderData.customer_name,
            company: orderData.customer_name,
            email: orderData.customer_email,
            phone: orderData.customer_phone,
            address: orderData.customer_address || '',
            city: orderData.customer_city || '',
            country: orderData.customer_country || '',
            status: 'new',
            source: 'Интернет-магазин',
            description: 'Лид создан автоматически при оформлении заказа'
          })
          .select()
          .single();

        if (leadError) {
          console.error('Error creating lead:', leadError);
          return new Response(
            JSON.stringify({ success: false, error: 'Failed to create lead' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        leadId = newLead.id;
        console.log('Created new lead:', leadId);
      }
    }

    // Create ecommerce order
    const { data: ecommerceOrder, error: orderError } = await supabase
      .from('ecommerce_orders')
      .insert({
        company_id: companyId,
        user_id: orderData.user_id || apiKeyData.created_by,
        order_number: orderNumber,
        customer_name: orderData.customer_name,
        customer_email: orderData.customer_email,
        customer_phone: orderData.customer_phone,
        customer_address: orderData.customer_address || '',
        customer_city: orderData.customer_city || '',
        customer_country: orderData.customer_country || '',
        customer_postal_code: orderData.customer_postal_code || '',
        items: orderData.items,
        payment_method: orderData.payment_method,
        order_notes: orderData.order_notes || '',
        subtotal: subtotal,
        shipping_cost: shippingCost,
        total: total,
        status: 'pending',
        stage: orderData.sale_stage || 'new' // Используем переданный статус или 'new' по умолчанию
      })
      .select()
      .single();

    if (orderError) {
      console.error('Error creating order:', orderError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to create order' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Ecommerce order created:', ecommerceOrder.id);

    // Create sale with same stage as order
    const saleStage = orderData.sale_stage || 'new';
    const { data: sale, error: saleError } = await supabase
      .from('sales')
      .insert({
        company_id: companyId,
        user_id: orderData.user_id || apiKeyData.created_by,
        lead_id: leadId,
        amount: total,
        stage: saleStage,
        probability: saleStage === 'completed' ? 100 : 50,
        close_date: new Date().toISOString().split('T')[0],
        notes: `Заказ ${orderNumber}${orderData.order_notes ? ': ' + orderData.order_notes : ''}`
      })
      .select()
      .single();

    if (saleError) {
      console.error('Error creating sale:', saleError);
    } else {
      console.log('Sale created:', sale.id);

      // Create sale items
      const saleItems = orderData.items.map(item => ({
        sale_id: sale.id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.price,
        total_price: item.price * item.quantity
      }));

      const { error: saleItemsError } = await supabase
        .from('sale_items')
        .insert(saleItems);

      if (saleItemsError) {
        console.error('Error creating sale items:', saleItemsError);
      } else {
        console.log('Sale items created:', saleItems.length);
      }

      // Create stock movements from the actual warehouse where product was taken
      for (const item of itemsWithWarehouses) {
        try {
          const { error: stockError } = await supabase
            .from('stock_movements')
            .insert({
              company_id: companyId,
              product_id: item.product_id,
              warehouse_from_id: item.final_warehouse_id,
              quantity: item.quantity,
              movement_type: 'sale',
              reference_id: sale.id,
              notes: `Продажа по заказу ${orderNumber}`,
              created_by: orderData.user_id || apiKeyData.created_by
            });

          if (stockError) {
            console.error('Error creating stock movement (non-blocking):', stockError);
          } else {
            console.log('Stock movement created for product:', item.product_id);
          }
        } catch (stockErr) {
          console.error('Exception creating stock movement (non-blocking):', stockErr);
          // Continue with order - stock movement failure shouldn't block the order
        }
      }
    }

    // Create delivery if delivery data is provided
    if (orderData.delivery) {
      const { error: deliveryError } = await supabase
        .from('deliveries')
        .insert({
          company_id: companyId,
          user_id: orderData.user_id || apiKeyData.created_by,
          ecommerce_order_id: ecommerceOrder.id,
          sale_id: sale?.id || null,
          recipient_name: orderData.customer_name,
          recipient_phone: orderData.customer_phone,
          address: orderData.customer_address || '',
          delivery_date: orderData.delivery.delivery_date || null,
          delivery_time: orderData.delivery.delivery_time || null,
          delivery_type: orderData.delivery.delivery_type || 'standard',
          status: 'pending',
          cost: shippingCost,
          notes: orderData.delivery.notes || ''
        });

      if (deliveryError) {
        console.error('Error creating delivery:', deliveryError);
      } else {
        console.log('Delivery created');
      }
    }

    // Update API key usage
    await supabase.rpc('increment_api_key_usage', { p_api_key: apiKey });

    return new Response(
      JSON.stringify({
        success: true,
        order_id: ecommerceOrder.id,
        order_number: orderNumber,
        total: total,
        lead_id: leadId
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Unexpected error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
