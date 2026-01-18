import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-api-key',
};

const COMPANY_ID = 'eee6f6f4-4675-45bd-b2c7-f8ca4baba965';

interface OrderItem {
  product_id: string;
  product_name?: string;
  quantity: number;
  price: number;
  price_type?: string;
  warehouse_id?: string;
}

interface OrderData {
  name: string;
  email?: string;
  phone: string;
  address?: string;
  city?: string;
  postal_code?: string;
  payment_method?: string;
  shipping_cost?: number;
  notes?: string;
  delivery_date?: string;
  delivery_time?: string;
  user_id?: string;
  warehouse_id?: string;
  delivery_method?: string;
  items: OrderItem[];
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supabase = createClient(supabaseUrl, supabaseKey);

  // Parse URL path
  const url = new URL(req.url);
  const pathParts = url.pathname.split('/').filter(Boolean);
  // Path format: /ecommerce-api/endpoint or /ecommerce-api/endpoint/param
  const endpoint = pathParts[pathParts.length - 1] || pathParts[pathParts.length - 2];
  
  console.log('ecommerce-api request:', req.method, url.pathname, 'endpoint:', endpoint);

  // Validate API key
  const apiKey = req.headers.get('x-api-key');
  if (!apiKey) {
    return new Response(JSON.stringify({ success: false, error: 'Missing API key' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const { data: keyData, error: keyError } = await supabase
    .from('api_keys')
    .select('*')
    .eq('api_key', apiKey)
    .eq('is_active', true)
    .single();

  if (keyError || !keyData) {
    return new Response(JSON.stringify({ success: false, error: 'Invalid API key' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const companyId = keyData.company_id;

  try {
    // Route based on endpoint and method
    if (endpoint === 'orders' && req.method === 'POST') {
      return await handleCreateOrder(supabase, req, companyId, keyData);
    }
    
    if (endpoint === 'orders' && req.method === 'GET') {
      const email = url.searchParams.get('email');
      return await handleGetOrders(supabase, email, companyId);
    }
    
    if (endpoint === 'reference' && req.method === 'GET') {
      const type = url.searchParams.get('type');
      return await handleGetReference(supabase, type, companyId);
    }
    
    if (endpoint === 'products' && req.method === 'GET') {
      const warehouseId = url.searchParams.get('warehouse_id');
      return await handleGetProducts(supabase, warehouseId, companyId);
    }
    
    if (endpoint === 'warehouses' && req.method === 'GET') {
      return await handleGetWarehouses(supabase, companyId);
    }

    return new Response(JSON.stringify({ success: false, error: 'Endpoint not found' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('ecommerce-api error:', error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

// === Handlers ===

async function handleCreateOrder(supabase: any, req: Request, companyId: string, keyData: any) {
  const orderData: OrderData = await req.json();
  console.log('Creating order:', orderData);

  // Validate required fields
  if (!orderData.name || !orderData.phone || !orderData.items?.length) {
    return new Response(JSON.stringify({ 
      success: false, 
      error: 'Missing required fields: name, phone, items' 
    }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Calculate totals
  const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shippingCost = orderData.shipping_cost || 0;
  const total = subtotal + shippingCost;

  // Find or create lead
  let leadId: string | null = null;
  
  // Try to find existing lead by phone or email
  const { data: existingLead } = await supabase
    .from('leads')
    .select('id')
    .eq('company_id', companyId)
    .or(`phone.eq.${orderData.phone}${orderData.email ? `,email.eq.${orderData.email}` : ''}`)
    .limit(1)
    .single();

  if (existingLead) {
    leadId = existingLead.id;
  } else {
    // Create new lead
    const { data: newLead, error: leadError } = await supabase
      .from('leads')
      .insert({
        company_id: companyId,
        user_id: companyId, // System user
        contact: orderData.name,
        company: orderData.name,
        email: orderData.email || null,
        phone: orderData.phone,
        address: orderData.address || null,
        city: orderData.city || null,
        status: 'new',
        source: 'Интернет-магазин',
      })
      .select('id')
      .single();

    if (leadError) {
      console.error('Error creating lead:', leadError);
      throw new Error('Failed to create lead');
    }
    leadId = newLead.id;
  }

  // Generate order number
  const orderNumber = `ORD-${Date.now()}`;

  // Determine sale stage based on payment method
  let saleStage = 'new';
  if (orderData.payment_method === 'online') {
    saleStage = 'unpaid';
  }

  // Get sale stage ID
  const { data: stageData } = await supabase
    .from('sale_stages')
    .select('id')
    .eq('name', saleStage)
    .or(`company_id.eq.${companyId},company_id.is.null`)
    .limit(1)
    .single();

  // Create ecommerce_order
  const { data: ecomOrder, error: ecomError } = await supabase
    .from('ecommerce_orders')
    .insert({
      company_id: companyId,
      order_number: orderNumber,
      customer_name: orderData.name,
      customer_email: orderData.email || '',
      customer_phone: orderData.phone,
      customer_address: orderData.address || null,
      customer_city: orderData.city || null,
      customer_postal_code: orderData.postal_code || null,
      payment_method: orderData.payment_method || 'cash',
      shipping_cost: shippingCost,
      subtotal: subtotal,
      total: total,
      items: orderData.items,
      order_notes: orderData.notes || null,
      status: 'pending',
      stage: saleStage,
      user_id: orderData.user_id || null,
      warehouse_id: orderData.warehouse_id || null,
    })
    .select('id')
    .single();

  if (ecomError) {
    console.error('Error creating ecommerce order:', ecomError);
    throw new Error('Failed to create order');
  }

  // Create sale - use keyData.created_by as user_id (the real user who owns the API key)
  const { data: sale, error: saleError } = await supabase
    .from('sales')
    .insert({
      company_id: companyId,
      user_id: keyData.created_by, // Use the actual user who created the API key
      lead_id: leadId,
      stage: saleStage,
      amount: total,
      notes: `Заказ ${orderNumber}`,
      probability: saleStage === 'new' ? 50 : (saleStage === 'unpaid' ? 30 : 50),
      payment_method: orderData.payment_method || 'cash',
    })
    .select('id')
    .single();

  if (saleError) {
    console.error('Error creating sale:', saleError);
  }

  // Create sale items
  if (sale && orderData.items.length > 0) {
    const saleItems = orderData.items.map(item => ({
      sale_id: sale.id,
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: item.price,
      total_price: item.price * item.quantity,
    }));

    await supabase.from('sale_items').insert(saleItems);
  }

  // Create delivery if address provided
  let deliveryId: string | null = null;
  if (orderData.address) {
    const { data: delivery, error: deliveryError } = await supabase
      .from('deliveries')
      .insert({
        company_id: companyId,
        user_id: keyData.created_by, // Use the actual user who created the API key
        sale_id: sale?.id || null,
        ecommerce_order_id: ecomOrder.id,
        recipient_name: orderData.name,
        recipient_phone: orderData.phone,
        address: `${orderData.address}${orderData.city ? ', ' + orderData.city : ''}${orderData.postal_code ? ', ' + orderData.postal_code : ''}`,
        cost: shippingCost,
        status: 'pending',
        delivery_type: 'standard',
        delivery_date: orderData.delivery_date || null,
        delivery_time: orderData.delivery_time || null,
      })
      .select('id')
      .single();

    if (!deliveryError && delivery) {
      deliveryId = delivery.id;
    }
  }

  // Update API key usage
  await supabase
    .from('api_keys')
    .update({ 
      last_used_at: new Date().toISOString(),
      usage_count: (keyData?.usage_count || 0) + 1 
    })
    .eq('api_key', req.headers.get('x-api-key'));

  return new Response(JSON.stringify({
    success: true,
    order_id: ecomOrder.id,
    order_number: orderNumber,
    sale_id: sale?.id || null,
    lead_id: leadId,
    delivery_id: deliveryId,
    subtotal,
    shipping_cost: shippingCost,
    total,
    items_count: orderData.items.length,
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function handleGetOrders(supabase: any, email: string | null, companyId: string) {
  if (!email) {
    return new Response(JSON.stringify({ success: false, error: 'Email parameter required' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const { data: orders, error } = await supabase
    .from('ecommerce_orders')
    .select(`
      id,
      order_number,
      customer_name,
      total,
      status,
      stage,
      created_at
    `)
    .eq('company_id', companyId)
    .eq('customer_email', email)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching orders:', error);
    throw new Error('Failed to fetch orders');
  }

  // Get stage labels
  const { data: stages } = await supabase
    .from('sale_stages')
    .select('name, label')
    .or(`company_id.eq.${companyId},company_id.is.null`);

  const stageMap = new Map(stages?.map((s: any) => [s.name, s.label]) || []);

  const ordersWithLabels = orders.map((order: any) => ({
    ...order,
    stage_label: stageMap.get(order.stage) || order.stage,
  }));

  return new Response(JSON.stringify({ success: true, orders: ordersWithLabels }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function handleGetReference(supabase: any, type: string | null, companyId: string) {
  if (!type) {
    return new Response(JSON.stringify({ success: false, error: 'Type parameter required' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  let tableName = '';
  let hasOrderIndex = false;
  
  switch (type) {
    case 'payment_methods':
      tableName = 'payment_methods';
      hasOrderIndex = false;
      break;
    case 'delivery_methods':
      tableName = 'delivery_methods';
      hasOrderIndex = false;
      break;
    case 'sale_stages':
      tableName = 'sale_stages';
      hasOrderIndex = true;
      break;
    case 'delivery_stages':
      tableName = 'delivery_stages';
      hasOrderIndex = true;
      break;
    case 'warehouses':
      tableName = 'warehouses';
      hasOrderIndex = false;
      break;
    case 'lead_sources':
      tableName = 'lead_sources';
      hasOrderIndex = false;
      break;
    default:
      return new Response(JSON.stringify({ success: false, error: 'Invalid reference type' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
  }

  let query = supabase
    .from(tableName)
    .select('*')
    .or(`company_id.eq.${companyId},company_id.is.null`);
  
  if (hasOrderIndex) {
    query = query.order('order_index', { ascending: true, nullsFirst: false });
  } else {
    query = query.order('name', { ascending: true });
  }

  const { data, error } = await query;

  if (error) {
    console.error(`Error fetching ${type}:`, error);
    throw new Error(`Failed to fetch ${type}`);
  }

  return new Response(JSON.stringify({ success: true, type, data }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function handleGetProducts(supabase: any, warehouseId: string | null, companyId: string) {
  // Get products with stock info
  const { data: products, error } = await supabase
    .from('products')
    .select(`
      id,
      name,
      barcode,
      price,
      retail_price,
      wholesale_price,
      status,
      description,
      image_url,
      stock,
      warehouse_id
    `)
    .eq('company_id', companyId)
    .eq('status', 'active');

  if (error) {
    console.error('Error fetching products:', error);
    throw new Error('Failed to fetch products');
  }

  // Map products with stock info
  const productsWithStock = products.map((product: any) => {
    const warehouseStock = product.warehouse_id ? [{
      warehouse_id: product.warehouse_id,
      warehouse_name: 'Склад',
      quantity: product.stock || 0,
    }] : [];
    
    const totalStock = product.stock || 0;
    
    let availableInWarehouse = null;
    if (warehouseId && product.warehouse_id === warehouseId) {
      availableInWarehouse = product.stock || 0;
    }

    return {
      ...product,
      stock: totalStock,
      warehouse_stock: warehouseStock,
      ...(warehouseId ? { available_in_warehouse: availableInWarehouse } : {}),
    };
  });

  return new Response(JSON.stringify({ success: true, data: productsWithStock }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function handleGetWarehouses(supabase: any, companyId: string) {
  const { data, error } = await supabase
    .from('warehouses')
    .select('id, name, address, is_active')
    .eq('company_id', companyId)
    .eq('is_active', true);

  if (error) {
    console.error('Error fetching warehouses:', error);
    throw new Error('Failed to fetch warehouses');
  }

  return new Response(JSON.stringify({ success: true, data }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
