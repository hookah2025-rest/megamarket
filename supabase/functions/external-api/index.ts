import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-api-key',
};

const VALID_API_KEY = 'crm_04e623d60a1b2843a078b86e9cff42856b8f9584acd715805620571e6a1ffc36';
const COMPANY_ID = 'df842c26-e144-4f99-be0f-a4263c62f6e8';

// Simple in-memory cache with TTL
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

function getCacheKey(pathname: string): string {
  return pathname;
}

function getFromCache(key: string): any | null {
  const cached = cache.get(key);
  if (!cached) return null;
  
  const now = Date.now();
  if (now - cached.timestamp > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  
  return cached.data;
}

function setCache(key: string, data: any): void {
  cache.set(key, { data, timestamp: Date.now() });
}

serve(async (req) => {
  console.log('=== NEW REQUEST RECEIVED ===');
  console.log('Request URL:', req.url);
  console.log('Request method:', req.method);
  console.log('Request headers:', Object.fromEntries(req.headers.entries()));
  
  if (req.method === 'OPTIONS') {
    console.log('Handling CORS preflight');
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Проверка API ключа
    const apiKey = req.headers.get('x-api-key');
    if (!apiKey || apiKey !== VALID_API_KEY) {
      console.error('Invalid or missing API key');
      return new Response(
        JSON.stringify({ error: 'API key is required. Include it in x-api-key header.' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const url = new URL(req.url);
    console.log('=== URL PARSING ===');
    console.log('Full URL:', req.url);
    console.log('Original pathname:', url.pathname);
    
    // Normalize pathname: strip deployment prefixes so we get clean endpoint like "/auth/register"
    let pathname = url.pathname;
    console.log('Step 1 - Raw pathname:', pathname);
    
    // Case 1: full edge URL with /functions/v1/external-api
    pathname = pathname.replace(/^\/functions\/v1\/external-api/, '');
    console.log('Step 2 - After removing /functions/v1/external-api:', pathname);
    
    // Case 2: function mounted directly as /external-api
    pathname = pathname.replace(/^\/external-api/, '');
    console.log('Step 3 - After removing /external-api:', pathname);
    
    // Ensure leading slash and default root
    if (!pathname.startsWith('/')) pathname = `/${pathname}`;
    if (pathname === '') pathname = '/';
    console.log('Step 4 - After ensuring leading slash:', pathname);

    // Also normalize trailing slashes so "/auth/register/" works the same
    const normalizedPath = pathname.replace(/\/+$/, '') || '/';

    console.log('Final cleaned pathname:', pathname);
    console.log('Final normalized pathname:', normalizedPath);
    
    console.log('=== PARSED REQUEST ===');
    console.log('Full URL:', req.url);
    console.log('Pathname:', pathname);
    console.log('Method:', req.method);
    console.log('Has API key:', !!apiKey);

    // GET /products/{id} - получить конкретный товар (ПЕРВЫМ!)
    console.log('=== CHECKING PRODUCTS/{ID} MATCH ===');
    console.log('Testing pathname:', pathname);
    
    const productsMatch = normalizedPath.match(/\/products\/([a-f0-9-]+)/);
    console.log('Products match result:', productsMatch);
    
    if (productsMatch && req.method === 'GET') {
      const productId = productsMatch[1]!;
      console.log('=== FETCHING SINGLE PRODUCT ===');
      console.log('Product ID:', productId);

      const { data: product, error } = await supabaseClient
        .from('products')
        .select('*')
        .eq('id', productId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching product:', error);
        return new Response(
          JSON.stringify({ data: null, error: error.message }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 404,
          }
        );
      }

      // Получаем остатки по всем складам и атрибуты товара
      if (product) {
        const { data: warehouseStock, error: stockError } = await supabaseClient
          .rpc('get_product_stock_all_warehouses', { p_product_id: productId });

        if (!stockError && warehouseStock && warehouseStock.length > 0) {
          // Получаем имена складов
          const { data: warehouses } = await supabaseClient
            .from('warehouses')
            .select('id, name')
            .in('id', warehouseStock.map((ws: any) => ws.warehouse_id));

          product.warehouse_stock = warehouseStock.map((ws: any) => ({
            warehouse_id: ws.warehouse_id,
            warehouse_name: warehouses?.find((w: any) => w.id === ws.warehouse_id)?.name || ws.warehouse_id,
            quantity: ws.quantity
          }));
        }

        // Загружаем атрибуты товара
        const { data: attributeValues, error: attrError } = await supabaseClient
          .from('product_attribute_values')
          .select(`
            id,
            value,
            attribute:product_attributes(name)
          `)
          .eq('product_id', productId);

        if (!attrError && attributeValues && attributeValues.length > 0) {
          product.product_attribute_values = attributeValues.map((av: any) => ({
            id: av.id,
            value: av.value,
            attribute_name: av.attribute?.name || 'Атрибут'
          }));
        }
      }

      console.log('Product found:', !!product);
      return new Response(
        JSON.stringify({ data: product }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    // POST /auth/register - регистрация пользователя
    if (normalizedPath === '/auth/register' && req.method === 'POST') {
      console.log('=== REGISTERING USER ===');
      const body = await req.json();
      const { email, password, first_name, last_name, phone, company_id } = body;

      console.log('Registration attempt for:', email);

      // Создаем пользователя в Supabase Auth
      const { data: authData, error: authError } = await supabaseClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          first_name,
          last_name,
          phone,
          company_id
        }
      });

      if (authError) {
        console.error('Auth error:', authError);
        return new Response(
          JSON.stringify({ error: authError.message }),
          {
            status: authError.message.includes('already exists') ? 409 : 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Создаем профиль пользователя
      const { error: profileError } = await supabaseClient
        .from('profiles')
        .insert({
          id: authData.user.id,
          email,
          first_name,
          last_name,
          phone,
          company_id
        });

      if (profileError) {
        console.error('Profile creation error:', profileError);
      }

      // Генерируем токен для пользователя
      const { data: sessionData, error: sessionError } = await supabaseClient.auth.admin.generateLink({
        type: 'magiclink',
        email,
      });

      console.log('Registration successful for:', email);

      return new Response(
        JSON.stringify({
          success: true,
          user: authData.user,
          id: authData.user.id,
          token: sessionData?.properties?.hashed_token || 'session_token'
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // GET /warehouses - получить все склады
    if (normalizedPath === '/warehouses' && req.method === 'GET') {
      console.log('=== FETCHING WAREHOUSES ===');
      const { data: warehouses, error } = await supabaseClient
        .from('warehouses')
        .select('*')
        .order('name');

      if (error) {
        console.error('Error fetching warehouses:', error);
        throw error;
      }

      console.log(`Loaded ${warehouses?.length || 0} warehouses`);

      return new Response(
        JSON.stringify({ data: warehouses || [] }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    // GET /products - получить все товары
    if (normalizedPath === '/products' && req.method === 'GET') {
      console.log('=== FETCHING ALL PRODUCTS ===');
      const { data: products, error } = await supabaseClient
        .from('products')
        .select('*')
        .eq('status', 'active')
        .order('name');

      if (error) {
        console.error('Error fetching products:', error);
        throw error;
      }

      console.log(`Loaded ${products?.length || 0} products`);

      // Обогащаем данными о складских остатках и атрибутах
      if (products && products.length > 0) {
        const { data: warehouses } = await supabaseClient
          .from('warehouses')
          .select('id, name');

        for (const product of products) {
          // Загружаем складские остатки
          const { data: warehouseStock, error: stockError } = await supabaseClient
            .rpc('get_product_stock_all_warehouses', { p_product_id: product.id });

          if (!stockError && warehouseStock && warehouseStock.length > 0) {
            product.warehouse_stock = warehouseStock.map((ws: any) => ({
              warehouse_id: ws.warehouse_id,
              warehouse_name: warehouses?.find((w: any) => w.id === ws.warehouse_id)?.name || ws.warehouse_id,
              quantity: ws.quantity
            }));
          }

          // Загружаем атрибуты товара
          const { data: attributeValues, error: attrError } = await supabaseClient
            .from('product_attribute_values')
            .select(`
              id,
              value,
              attribute:product_attributes(name)
            `)
            .eq('product_id', product.id);

          if (!attrError && attributeValues && attributeValues.length > 0) {
            product.product_attribute_values = attributeValues.map((av: any) => ({
              id: av.id,
              value: av.value,
              attribute_name: av.attribute?.name || 'Атрибут'
            }));
          }
        }
      }

      return new Response(
        JSON.stringify({ data: products || [] }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    // GET /product-groups - получить все группы товаров
    if (normalizedPath.endsWith('/product-groups') && req.method === 'GET') {
      const cacheKey = getCacheKey(normalizedPath);
      const cachedData = getFromCache(cacheKey);
      
      if (cachedData) {
        console.log('Returning cached product groups');
        return new Response(
          JSON.stringify({ data: cachedData }),
          {
            headers: { 
              ...corsHeaders, 
              'Content-Type': 'application/json',
              'X-Cache': 'HIT'
            },
            status: 200,
          }
        );
      }
      
      const { data: groups, error } = await supabaseClient
        .from('product_groups')
        .select('*')
        .order('name');

      if (error) {
        console.error('Error fetching product groups:', error);
        throw error;
      }

      console.log(`Loaded ${groups?.length || 0} product groups`);
      
      // Cache the result
      setCache(cacheKey, groups || []);

      return new Response(
        JSON.stringify({ data: groups || [] }),
        {
          headers: { 
            ...corsHeaders, 
            'Content-Type': 'application/json',
            'X-Cache': 'MISS'
          },
          status: 200,
        }
      );
    }

    // POST /auth/register - регистрация пользователя
    if (normalizedPath === '/auth/register' && req.method === 'POST') {
      console.log('=== REGISTERING USER ===');
      const body = await req.json();
      const { email, password, first_name, last_name, phone, company_id } = body;

      console.log('Registration attempt for:', email);

      // Создаем пользователя в Supabase Auth
      const { data: authData, error: authError } = await supabaseClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          first_name,
          last_name,
          phone,
          company_id
        }
      });

      if (authError) {
        console.error('Auth error:', authError);
        return new Response(
          JSON.stringify({ error: authError.message }),
          {
            status: authError.message.includes('already exists') ? 409 : 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Создаем профиль пользователя
      const { error: profileError } = await supabaseClient
        .from('profiles')
        .insert({
          id: authData.user.id,
          email,
          first_name,
          last_name,
          phone,
          company_id
        });

      if (profileError) {
        console.error('Profile creation error:', profileError);
      }

      // Генерируем токен для пользователя
      const { data: sessionData, error: sessionError } = await supabaseClient.auth.admin.generateLink({
        type: 'magiclink',
        email,
      });

      console.log('Registration successful for:', email);

      return new Response(
        JSON.stringify({
          success: true,
          user: authData.user,
          id: authData.user.id,
          token: sessionData?.properties?.hashed_token || 'session_token'
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // POST /auth/login - авторизация пользователя
    if (normalizedPath === '/auth/login' && req.method === 'POST') {
      console.log('=== LOGGING IN USER ===');
      const body = await req.json();
      const { email, password } = body;

      console.log('Login attempt for:', email);

      // Авторизуем пользователя
      const { data: authData, error: authError } = await supabaseClient.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        console.error('Login error:', authError);
        return new Response(
          JSON.stringify({ error: authError.message }),
          {
            status: 401,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Получаем данные профиля и leadId
      const { data: profile } = await supabaseClient
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();
      
      // Получаем lead_id
      const { data: leadData } = await supabaseClient
        .from('leads')
        .select('id')
        .eq('user_id', authData.user.id)
        .maybeSingle();

      console.log('Login successful for:', email);

      return new Response(
        JSON.stringify({
          success: true,
          user: {
            id: authData.user.id,
            email: authData.user.email,
            first_name: profile?.first_name,
            last_name: profile?.last_name,
            phone: profile?.phone,
            firstName: profile?.first_name,
            lastName: profile?.last_name,
            leadId: leadData?.id
          },
          token: authData.session.access_token
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // POST /web-chat - обработка веб-чата
    if (normalizedPath === '/web-chat' && req.method === 'POST') {
      console.log('=== WEB CHAT ENDPOINT ===');
      const body = await req.json();
      const { action, companyId, conversationId, name, phone, message, limit } = body;

      console.log('Action:', action);
      console.log('CompanyId:', companyId);

      // Действие: start - начать новый чат или продолжить существующий
      if (action === 'start') {
        console.log('Starting new chat for:', name, phone);

        // Ищем существующий разговор по номеру телефона
        let existingConversation = null;
        if (phone) {
          const { data } = await supabaseClient
            .from('chat_messages')
            .select('user_id')
            .eq('user_id', phone)
            .limit(1)
            .maybeSingle();
          
          if (data) {
            existingConversation = data.user_id;
          }
        }

        const newConversationId = existingConversation || phone || `conv_${Date.now()}`;

        // Сохраняем первое сообщение
        const { data: savedMessage, error: messageError } = await supabaseClient
          .from('chat_messages')
          .insert({
            user_id: newConversationId,
            message,
            sender: 'user',
          })
          .select()
          .single();

        if (messageError) {
          console.error('Error saving message:', messageError);
          return new Response(
            JSON.stringify({ success: false, error: messageError.message }),
            {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }

        console.log('Chat started, conversationId:', newConversationId);

        return new Response(
          JSON.stringify({
            success: true,
            conversationId: newConversationId,
            messageId: savedMessage.id
          }),
          {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Действие: send - отправить сообщение
      if (action === 'send') {
        console.log('Sending message to conversation:', conversationId);

        const { data: savedMessage, error: messageError } = await supabaseClient
          .from('chat_messages')
          .insert({
            user_id: conversationId,
            message,
            sender: 'user',
          })
          .select()
          .single();

        if (messageError) {
          console.error('Error saving message:', messageError);
          return new Response(
            JSON.stringify({ success: false, error: messageError.message }),
            {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }

        return new Response(
          JSON.stringify({
            success: true,
            messageId: savedMessage.id
          }),
          {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Действие: history - получить историю сообщений
      if (action === 'history') {
        console.log('Getting history for conversation:', conversationId);

        const { data: messages, error: historyError } = await supabaseClient
          .from('chat_messages')
          .select('*')
          .eq('user_id', conversationId)
          .order('created_at', { ascending: true })
          .limit(limit || 50);

        if (historyError) {
          console.error('Error getting history:', historyError);
          return new Response(
            JSON.stringify({ success: false, error: historyError.message }),
            {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }

        return new Response(
          JSON.stringify({
            success: true,
            messages: messages || []
          }),
          {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Действие: poll - получить новые сообщения
      if (action === 'poll') {
        console.log('Polling messages for conversation:', conversationId);

        const { data: messages, error: pollError } = await supabaseClient
          .from('chat_messages')
          .select('*')
          .eq('user_id', conversationId)
          .eq('sender', 'bot')
          .order('created_at', { ascending: false })
          .limit(10);

        if (pollError) {
          console.error('Error polling messages:', pollError);
          return new Response(
            JSON.stringify({ success: false, error: pollError.message }),
            {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }

        return new Response(
          JSON.stringify({
            success: true,
            messages: messages || []
          }),
          {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Неизвестное действие
      return new Response(
        JSON.stringify({ success: false, error: 'Unknown action' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // POST /orders - создание заказа
    if (normalizedPath === '/orders' && req.method === 'POST') {
      console.log('=== CREATING ORDER ===');
      
      let body;
      try {
        body = await req.json();
        console.log('Received order body:', JSON.stringify(body, null, 2));
      } catch (e) {
        console.error('Failed to parse request body:', e);
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: 'Invalid request body' 
          }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      
      if (!body) {
        console.error('Order body is empty');
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: 'Order data is required' 
          }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      
      const { 
        customer_name, 
        customer_email, 
        customer_phone, 
        customer_address,
        items = [],
        payment_method = 'cash',
        lead_id,
        user_id = 'df842c26-e144-4f99-be0f-a4263c62f6e8' // Default company owner ID
      } = body;

      console.log('Order data:', { customer_name, customer_email, customer_phone, items: items.length });

      // Валидация обязательных полей
      if (!customer_name || !customer_email || !customer_phone || !items.length) {
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: 'Missing required fields: customer_name, customer_email, customer_phone, items' 
          }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Генерируем номер заказа
      const orderNumber = `ORD-${Date.now()}`;

      // Рассчитываем итоговую сумму
      const total = items.reduce((sum: number, item: any) => {
        return sum + (item.price * item.quantity);
      }, 0);

      // Создаем заказ
      const { data: order, error: orderError } = await supabaseClient
        .from('orders')
        .insert({
          company_id: 'df842c26-e144-4f99-be0f-a4263c62f6e8',
          user_id,
          lead_id: lead_id || null,
          order_number: orderNumber,
          customer_name,
          customer_email,
          customer_phone,
          customer_address: customer_address || null,
          payment_method,
          items,
          total,
          status: 'pending'
        })
        .select()
        .single();

      if (orderError) {
        console.error('Error creating order:', orderError);
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: 'Failed to create order: ' + orderError.message 
          }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      console.log('Order created:', order.id);

      return new Response(
        JSON.stringify({
          success: true,
          order_id: order.id,
          order_number: orderNumber,
          total
        }),
        {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // GET /yoomoney-settings - получение настроек YooMoney
    if (normalizedPath === '/yoomoney-settings' && req.method === 'GET') {
      console.log('=== FETCHING YOOMONEY SETTINGS ===');
      
      try {
        // Get company_id from API key
        const { data: apiKeyData, error: apiKeyError } = await supabaseClient
          .from('api_keys')
          .select('company_id')
          .eq('api_key', apiKey)
          .single();

        if (apiKeyError || !apiKeyData) {
          console.error('API key not found');
          return new Response(
            JSON.stringify({ error: 'Invalid API key' }),
            { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const companyId = apiKeyData.company_id;
        console.log('Company ID from API key:', companyId);

        // Fetch YooMoney settings for the company
        const { data: settings, error: settingsError } = await supabaseClient
          .from('yoomoney_settings')
          .select('is_enabled, shop_id, test_mode')
          .eq('company_id', companyId)
          .maybeSingle();

        if (settingsError && settingsError.code !== 'PGRST116') {
          console.error('Error fetching YooMoney settings:', settingsError);
          return new Response(
            JSON.stringify({ error: 'Failed to fetch YooMoney settings' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Return settings or default values if not configured
        const responseData = settings || {
          is_enabled: false,
          shop_id: null,
          test_mode: false
        };

        console.log('YooMoney settings:', responseData);

        return new Response(
          JSON.stringify({ data: responseData }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      } catch (error) {
        console.error('Error in /yoomoney-settings:', error);
        return new Response(
          JSON.stringify({ error: 'Internal server error' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // POST /create-yoomoney-payment - создание платежа YooMoney
    if (normalizedPath === '/create-yoomoney-payment' && req.method === 'POST') {
      console.log('=== CREATING YOOMONEY PAYMENT ===');
      
      try {
        const body = await req.json();
        const { amount, order_id, description, customer_email, return_url } = body;

        if (!amount || !order_id || !description) {
          return new Response(
            JSON.stringify({ error: 'Missing required fields: amount, order_id, description' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Get company_id from API key
        const { data: apiKeyData, error: apiKeyError } = await supabaseClient
          .from('api_keys')
          .select('company_id')
          .eq('api_key', apiKey)
          .single();

        if (apiKeyError || !apiKeyData) {
          return new Response(
            JSON.stringify({ error: 'Invalid API key' }),
            { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const companyId = apiKeyData.company_id;

        // Fetch YooMoney settings including api_key
        const { data: settings, error: settingsError } = await supabaseClient
          .from('yoomoney_settings')
          .select('is_enabled, shop_id, test_mode, api_key')
          .eq('company_id', companyId)
          .single();

        if (settingsError || !settings) {
          return new Response(
            JSON.stringify({ error: 'YooMoney not configured for this company' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (!settings.is_enabled) {
          return new Response(
            JSON.stringify({ error: 'YooMoney is disabled' }),
            { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (!settings.shop_id || !settings.api_key) {
          return new Response(
            JSON.stringify({ error: 'YooMoney credentials not configured' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Create payment via YooKassa API (YooMoney)
        const yookassaUrl = 'https://api.yookassa.ru/v3/payments';
        const authString = btoa(`${settings.shop_id}:${settings.api_key}`);

        const paymentData = {
          amount: {
            value: amount.toFixed(2),
            currency: 'RUB'
          },
          capture: true,
          confirmation: {
            type: 'redirect',
            return_url: return_url || `${req.headers.get('origin')}/thank-you`
          },
          description: description,
          metadata: {
            order_id: order_id
          }
        };

        if (customer_email) {
          (paymentData as any).receipt = {
            customer: {
              email: customer_email
            },
            items: [{
              description: description,
              quantity: '1.00',
              amount: {
                value: amount.toFixed(2),
                currency: 'RUB'
              },
              vat_code: 1,
              payment_subject: 'commodity',
              payment_mode: 'full_payment'
            }]
          };
        }

        console.log('Creating YooKassa payment:', paymentData);

        const yookassaResponse = await fetch(yookassaUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${authString}`,
            'Content-Type': 'application/json',
            'Idempotence-Key': `${order_id}-${Date.now()}`
          },
          body: JSON.stringify(paymentData)
        });

        if (!yookassaResponse.ok) {
          const errorText = await yookassaResponse.text();
          console.error('YooKassa API error:', errorText);
          return new Response(
            JSON.stringify({ error: 'Failed to create payment', details: errorText }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const payment = await yookassaResponse.json();
        console.log('YooKassa payment created:', payment);

        return new Response(
          JSON.stringify({ 
            data: {
              payment_id: payment.id,
              confirmation_url: payment.confirmation.confirmation_url,
              status: payment.status
            }
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );

      } catch (error: any) {
        console.error('Error in /create-yoomoney-payment:', error);
        return new Response(
          JSON.stringify({ error: 'Internal server error', details: error?.message || 'Unknown error' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // GET /delivery-methods - получить методы доставки
    if (normalizedPath === '/delivery-methods' && req.method === 'GET') {
      console.log('=== FETCHING DELIVERY METHODS ===');
      
      try {
        const { data: deliveryMethods, error } = await supabaseClient
          .from('delivery_methods')
          .select('*')
          .eq('is_active', true)
          .eq('company_id', COMPANY_ID)
          .order('name');

        if (error) {
          console.error('Error fetching delivery methods:', error);
          throw error;
        }

        console.log(`Loaded ${deliveryMethods?.length || 0} delivery methods`);

        return new Response(
          JSON.stringify({ data: deliveryMethods || [] }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
          }
        );
      } catch (error: any) {
        console.error('Error in /delivery-methods:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch delivery methods', details: error?.message || 'Unknown error' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // GET /sale-stages - получить статусы продаж
    if (normalizedPath === '/sale-stages' && req.method === 'GET') {
      console.log('=== FETCHING SALE STAGES ===');
      
      try {
        const { data: saleStages, error } = await supabaseClient
          .from('sale_stages')
          .select('*')
          .eq('company_id', COMPANY_ID)
          .order('name');

        if (error) {
          console.error('Error fetching sale stages:', error);
          throw error;
        }

        console.log(`Loaded ${saleStages?.length || 0} sale stages`);

        return new Response(
          JSON.stringify({ data: saleStages || [] }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
          }
        );
      } catch (error: any) {
        console.error('Error in /sale-stages:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch sale stages', details: error?.message || 'Unknown error' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // GET /payment-methods - получить методы оплаты
    if (normalizedPath === '/payment-methods' && req.method === 'GET') {
      console.log('=== FETCHING PAYMENT METHODS ===');
      
      try {
        const { data: paymentMethods, error } = await supabaseClient
          .from('payment_methods')
          .select('*')
          .eq('is_active', true)
          .eq('is_visible', true)
          .or(`company_id.eq.${COMPANY_ID},company_id.is.null`)
          .order('order_index');

        if (error) {
          console.error('Error fetching payment methods:', error);
          throw error;
        }

        console.log(`Loaded ${paymentMethods?.length || 0} payment methods`);

        return new Response(
          JSON.stringify({ data: paymentMethods || [] }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
          }
        );
      } catch (error: any) {
        console.error('Error in /payment-methods:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch payment methods', details: error?.message || 'Unknown error' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // GET /ecommerce-reference - универсальный endpoint для справочников
    if (normalizedPath === '/ecommerce-reference' && req.method === 'GET') {
      console.log('=== FETCHING ECOMMERCE REFERENCE ===');
      
      try {
        const url = new URL(req.url);
        const type = url.searchParams.get('type');

        if (!type) {
          return new Response(
            JSON.stringify({ error: 'Missing type parameter' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        let data = null;
        let error = null;

        switch (type) {
          case 'payment_methods':
            const result = await supabaseClient
              .from('payment_methods')
              .select('*')
              .eq('is_active', true)
              .eq('is_visible', true)
              .or(`company_id.eq.${COMPANY_ID},company_id.is.null`)
              .order('order_index');
            data = result.data;
            error = result.error;
            break;

          case 'delivery_methods':
            const deliveryResult = await supabaseClient
              .from('delivery_methods')
              .select('*')
              .eq('is_active', true)
              .eq('company_id', COMPANY_ID)
              .order('name');
            data = deliveryResult.data;
            error = deliveryResult.error;
            break;

          case 'sale_stages':
            const stagesResult = await supabaseClient
              .from('sale_stages')
              .select('*')
              .eq('company_id', COMPANY_ID)
              .order('order_index');
            data = stagesResult.data;
            error = stagesResult.error;
            break;

          default:
            return new Response(
              JSON.stringify({ error: 'Invalid type parameter' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        if (error) {
          console.error(`Error fetching ${type}:`, error);
          throw error;
        }

        console.log(`Loaded ${data?.length || 0} ${type}`);

        return new Response(
          JSON.stringify({ data: data || [] }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
          }
        );
      } catch (error: any) {
        console.error('Error in /ecommerce-reference:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch reference data', details: error?.message || 'Unknown error' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // GET /delivery-stages - получить статусы доставки
    if (normalizedPath === '/delivery-stages' && req.method === 'GET') {
      console.log('=== FETCHING DELIVERY STAGES ===');
      
      try {
        const { data: deliveryStages, error } = await supabaseClient
          .from('delivery_stages')
          .select('*')
          .eq('company_id', COMPANY_ID)
          .order('name');

        if (error) {
          console.error('Error fetching delivery stages:', error);
          throw error;
        }

        console.log(`Loaded ${deliveryStages?.length || 0} delivery stages`);

        return new Response(
          JSON.stringify({ data: deliveryStages || [] }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
          }
        );
      } catch (error: any) {
        console.error('Error in /delivery-stages:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch delivery stages', details: error?.message || 'Unknown error' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // POST /update-order-status - обновление статуса заказа
    if (normalizedPath === '/update-order-status' && req.method === 'POST') {
      console.log('=== UPDATING ORDER STATUS ===');
      
      try {
        const body = await req.json();
        const { order_id, status } = body;

        console.log('Updating order:', order_id, 'to status:', status);

        if (!order_id || !status) {
          return new Response(
            JSON.stringify({ error: 'order_id and status are required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Обновляем статус заказа в таблице ecommerce_orders
        const { data: order, error: updateError } = await supabaseClient
          .from('ecommerce_orders')
          .update({ 
            stage: status,
            updated_at: new Date().toISOString()
          })
          .eq('id', order_id)
          .select()
          .single();

        if (updateError) {
          console.error('Error updating order status:', updateError);
          return new Response(
            JSON.stringify({ error: updateError.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Если статус rejected, также обновляем статус доставки на cancelled
        if (status === 'rejected') {
          const { error: deliveryError } = await supabaseClient
            .from('deliveries')
            .update({ 
              status: 'cancelled',
              updated_at: new Date().toISOString()
            })
            .eq('ecommerce_order_id', order_id);

          if (deliveryError) {
            console.error('Error updating delivery status:', deliveryError);
            // Не прерываем запрос, если обновление доставки не удалось
          } else {
            console.log('Delivery status updated to cancelled');
          }
        }

        console.log('Order status updated successfully:', order);

        return new Response(
          JSON.stringify({ 
            success: true,
            data: order
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );

      } catch (error: any) {
        console.error('Error in /update-order-status:', error);
        return new Response(
          JSON.stringify({ error: 'Internal server error', details: error?.message || 'Unknown error' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // POST /sales - создание продажи
    if (normalizedPath === '/sales' && req.method === 'POST') {
      console.log('=== CREATING SALE ===');
      const body = await req.json();
      const { 
        user_id,
        amount,
        stage = 'prospect',
        probability = 50,
        close_date,
        payment_method = 'cash',
        notes
      } = body;

      console.log('Sale data:', { user_id, amount, stage, notes });

      // Создаем продажу
      const { data: sale, error: saleError } = await supabaseClient
        .from('sales')
        .insert({
          company_id: 'df842c26-e144-4f99-be0f-a4263c62f6e8',
          user_id: user_id || 'df842c26-e144-4f99-be0f-a4263c62f6e8',
          amount: amount || 0,
          stage,
          probability,
          close_date: close_date || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          payment_method,
          notes: notes || 'Продажа из интернет-магазина'
        })
        .select()
        .single();

      if (saleError) {
        console.error('Error creating sale:', saleError);
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: saleError.message 
          }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      console.log('Sale created successfully:', sale.id);

      return new Response(
        JSON.stringify({ 
          success: true,
          sale 
        }),
        {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Если endpoint не найден
    console.log('=== NO MATCHING ENDPOINT ===');
    console.log('Final pathname:', pathname);
    console.log('Final normalizedPath:', normalizedPath);
    console.log('Method:', req.method);
    console.log('All checks failed');
    
    return new Response(
      JSON.stringify({ 
        error: 'Invalid endpoint or method (router miss)', 
        receivedPath: pathname,
        normalizedPath: normalizedPath,
        method: req.method,
        urlInfo: {
          originalUrl: req.url,
          urlPathname: url.pathname
        },
        checkedConditions: {
          'normalizedPath.startsWith("/auth/")': normalizedPath.startsWith('/auth/'),
          'normalizedPath === "/auth/register"': normalizedPath === '/auth/register',
          'normalizedPath === "/auth/login"': normalizedPath === '/auth/login',
          'req.method === "POST"': req.method === 'POST'
        }
      }),
      {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in external-api function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
