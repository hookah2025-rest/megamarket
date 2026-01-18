import { supabase } from "@/integrations/supabase/client";
import { COMPANY_ID } from "./constants";
import { getCrmApiKey, getCrmApiUrl } from "@/config/store-config";

// API Version marker
const API_VERSION = "v3.0.0";
console.log('API module loaded, version:', API_VERSION);
console.log('This version uses dynamic config from store-config');

// Получаем настройки из конфига
const getApiConfig = () => {
  const apiKey = getCrmApiKey();
  const apiUrl = getCrmApiUrl();
  // Supabase Edge Functions URL для ecommerce-api
  const supabaseUrl = 'https://beydaruokdehcicvxpgs.supabase.co/functions/v1';
  return { apiKey, apiUrl, supabaseUrl };
};

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  category_name?: string;
  stock?: number;
  barcode?: string;
  group_id?: string;
  wholesale_price?: number;
  retail_price?: number;
  warehouse_id?: string;
  warehouse_name?: string;
  warehouse_stock?: Array<{
    warehouse_id: string;
    warehouse_name: string;
    quantity: number;
  }>;
  available_stock?: number;
  product_attribute_values?: Array<{
    attribute_name: string;
    value: string;
  }>;
}

export interface Lead {
  company: string;
  email: string;
  phone: string;
  status: string;
  address?: string;
  comment?: string;
  user_id?: string;
}

export interface YooMoneySettings {
  is_enabled: boolean;
  shop_id: string | null;
  test_mode: boolean;
}

export const wmasterAPI = {
  // Получение настроек YooMoney
  async getYooMoneySettings(): Promise<YooMoneySettings | null> {
    const { apiKey, supabaseUrl } = getApiConfig();
    const BASE_URL = `${supabaseUrl}/external-api`;
    
    try {
      const response = await fetch(`${BASE_URL}/yoomoney-settings`, {
        method: 'GET',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch YooMoney settings');
      }

      const result = await response.json();
      return result.data || null;
    } catch (error) {
      console.error('Error fetching YooMoney settings:', error);
      return null;
    }
  },

  // Получение складов через ecommerce-api
  async getWarehouses() {
    const { apiKey, supabaseUrl } = getApiConfig();
    const API_URL = `${supabaseUrl}/ecommerce-api/warehouses`;
    
    try {
      const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch warehouses');
      }

      const data = await response.json();
      console.log(`Loaded ${data?.data?.length || 0} warehouses from ecommerce-api`);
      return data?.data || [];
    } catch (error) {
      console.error('Error fetching warehouses:', error);
      return [];
    }
  },

  // Получение товаров по складу
  // Проверка наличия товара на складе (используем данные из products API)
  async checkProductStock(productId: string, warehouseId: string): Promise<{ available: boolean; quantity: number }> {
    try {
      // Загружаем данные о конкретном товаре
      const product = await this.getProduct(productId);
      
      if (!product) {
        console.error('Product not found:', productId);
        return { available: false, quantity: 0 };
      }

      // Ищем остаток на указанном складе
      if (product.warehouse_stock && Array.isArray(product.warehouse_stock)) {
        const warehouseStock = product.warehouse_stock.find(
          (w: any) => w.warehouse_id === warehouseId
        );
        if (warehouseStock) {
          return { available: warehouseStock.quantity > 0, quantity: warehouseStock.quantity };
        }
      }

      // Fallback на общий stock если нет данных по складам
      const totalStock = product.stock || 0;
      return { available: totalStock > 0, quantity: totalStock };
    } catch (error) {
      console.error('Error checking product stock:', error);
      return { available: false, quantity: 0 };
    }
  },

  // Проверка наличия нескольких товаров (оптимизированная версия - один запрос)
  async checkMultipleProductsStock(items: Array<{ productId: string; warehouseId: string; quantity: number; name: string }>): Promise<{
    allAvailable: boolean;
    unavailableItems: Array<{ name: string; requested: number; available: number }>;
  }> {
    try {
      // Загружаем все товары одним запросом
      const productsData = await this.getProducts();
      const products = productsData?.products || [];
      
      const results = items.map((item) => {
        const product = products.find((p: any) => p.id === item.productId);
        
        if (!product) {
          return {
            name: item.name,
            requested: item.quantity,
            available: 0,
            isAvailable: false
          };
        }

        // Ищем остаток на указанном складе
        let availableQty = 0;
        if (product.warehouse_stock && Array.isArray(product.warehouse_stock)) {
          const warehouseStock = product.warehouse_stock.find(
            (w: any) => w.warehouse_id === item.warehouseId
          );
          if (warehouseStock) {
            availableQty = warehouseStock.quantity || 0;
          } else {
            // Если склад не найден, считаем общий остаток
            availableQty = product.warehouse_stock.reduce(
              (sum: number, w: any) => sum + (w.quantity || 0), 0
            );
          }
        } else {
          availableQty = product.stock || 0;
        }

        return {
          name: item.name,
          requested: item.quantity,
          available: availableQty,
          isAvailable: availableQty >= item.quantity
        };
      });

      const unavailableItems = results
        .filter(r => !r.isAvailable)
        .map(r => ({ name: r.name, requested: r.requested, available: r.available }));

      return {
        allAvailable: unavailableItems.length === 0,
        unavailableItems
      };
    } catch (error) {
      console.error('Error checking multiple products stock:', error);
      // В случае ошибки позволяем продолжить (проверка на бэкенде)
      return { allAvailable: true, unavailableItems: [] };
    }
  },

  async getProductsByWarehouse(warehouseId: string) {
    const { apiKey, supabaseUrl } = getApiConfig();
    const BASE_URL = `${supabaseUrl}/external-api`;
    
    try {
      const response = await fetch(`${BASE_URL}/products?warehouse_id=${warehouseId}`, {
        method: 'GET',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }

      const data = await response.json();
      console.log(`Loaded ${data?.data?.length || 0} products for warehouse ${warehouseId}`);
      return data?.data || [];
    } catch (error) {
      console.error('Error fetching products by warehouse:', error);
      return [];
    }
  },

  async getPaymentMethods() {
    console.log('Loading payment methods via ecommerce-api...');
    const { apiKey, supabaseUrl } = getApiConfig();
    const API_URL = `${supabaseUrl}/ecommerce-api/reference?type=payment_methods`;
    
    try {
      const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to load payment methods: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('Payment methods loaded:', result.data);
      return result.data || [];
    } catch (error) {
      console.error('Error loading payment methods:', error);
      return [];
    }
  },

  async getDeliveryMethods() {
    console.log('Loading delivery methods via ecommerce-api...');
    
    const { apiKey, supabaseUrl } = getApiConfig();
    const API_URL = `${supabaseUrl}/ecommerce-api/reference?type=delivery_methods`;
    
    try {
      const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        console.error('Failed to fetch delivery methods:', response.status);
        return [];
      }

      const result = await response.json();
      const deliveryMethods = result.data || [];
      
      if (deliveryMethods.length === 0) {
        console.warn('No delivery methods configured in system');
        return [];
      }
      
      const methods = deliveryMethods
        .filter((method: any) => method.is_active !== false)
        .map((method: any) => ({
          id: method.id,
          name: method.name || method.label,
          description: method.description || '',
          cost: parseFloat(method.cost || 0),
        }));
      
      console.log(`Loaded ${methods.length} delivery methods from ecommerce-api`);
      return methods;
    } catch (error) {
      console.error('Error fetching delivery methods:', error);
      return [];
    }
  },

  async getDeliveryMethodsFromDB() {
    // Deprecated: keeping for fallback only
    try {
      const { data, error } = await (supabase as any)
        .from('delivery_methods')
        .select('*')
        .eq('company_id', COMPANY_ID)
        .eq('is_active', true)
        .order('name');

      if (error) {
        console.error('Error loading delivery methods from DB:', error);
        return [];
      }

      console.log(`Loaded ${data?.length || 0} delivery methods from database`);
      return data || [];
    } catch (err) {
      console.error('Error in getDeliveryMethodsFromDB:', err);
      return [];
    }
  },

  async getProducts() {
    console.log('Loading products via external-api...');
    
    const { apiKey, supabaseUrl } = getApiConfig();
    const BASE_URL = `${supabaseUrl}/external-api`;
    
    try {
      const response = await fetch(`${BASE_URL}/products`, {
        method: 'GET',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log(`Loaded ${data?.data?.length || 0} products from external-api`);
      
      return { 
        products: data?.data || [],
        categories: data?.categories || []
      };
    } catch (err) {
      console.error('Error loading products:', err);
      return { products: [], categories: [] };
    }
  },

  async getProduct(id: string) {
    console.log('Loading product via external-api:', id);
    
    const { apiKey, supabaseUrl } = getApiConfig();
    const BASE_URL = `${supabaseUrl}/external-api`;
    
    try {
      const url = `${BASE_URL}/products/${id}`;
      console.log('Fetching from URL:', url);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        },
        cache: 'no-store'
      });
      
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error response:', errorText);
        return null;
      }
      
      const data = await response.json();
      console.log('API response data:', data);
      return data?.data || null;
    } catch (err) {
      console.error('Error loading product:', err);
      return null;
    }
  },

  async getProductGroups() {
    const { apiKey, supabaseUrl } = getApiConfig();
    const BASE_URL = `${supabaseUrl}/external-api`;
    
    // Default categories as fallback
    const DEFAULT_CATEGORIES = [
      {
        id: 'all',
        name: 'Все товары',
        description: 'Все доступные товары'
      }
    ];
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(`${BASE_URL}/product-groups`, {
        method: 'GET',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        },
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        if (response.status === 429) {
          console.warn('Rate limit for product groups, using default categories');
        }
        return { categories: DEFAULT_CATEGORIES };
      }
      
      const data = await response.json();
      const categories = data?.data || [];
      
      // Return default if no categories found
      if (categories.length === 0) {
        console.warn('No categories from API, using defaults');
        return { categories: DEFAULT_CATEGORIES };
      }
      
      return { categories };
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.error('Timeout loading product groups');
      } else {
        console.error('Error loading product groups:', err);
      }
      console.warn('Using default categories as fallback');
      return { categories: DEFAULT_CATEGORIES };
    }
  },

  async createOrder(order: Lead & { items: any[], total: number, warehouse_id?: string, delivery?: any, payment_method?: string, sale_stage?: string }) {
    console.log('Creating order via ecommerce-api...');
    
    const { apiKey, supabaseUrl } = getApiConfig();
    const API_URL = `${supabaseUrl}/ecommerce-api/orders`;
    
    try {
      // Формируем запрос согласно документации ecommerce-api
      const requestBody = {
        name: order.company,
        email: order.email,
        phone: order.phone,
        address: order.address || '',
        city: order.delivery?.city || '',
        postal_code: order.delivery?.postal_code || '',
        payment_method: order.payment_method || 'cash',
        shipping_cost: order.delivery?.cost || 0,
        notes: order.comment || '',
        user_id: (order as any).user_id || null,
        delivery_date: order.delivery?.delivery_date || null,
        delivery_time: order.delivery?.delivery_time || null,
        warehouse_id: order.warehouse_id || null,
        delivery_method: order.delivery?.delivery_method || order.delivery?.delivery_type || null,
        items: order.items.map(item => ({
          product_id: item.product_id || item.id,
          product_name: item.product_name || item.name || 'Товар',
          quantity: item.quantity,
          price: item.unit_price || item.price,
          price_type: item.price_type || item.priceType || null,
          warehouse_id: item.warehouse_id || order.warehouse_id || null
        }))
      };
      
      console.log('Sending order request to ecommerce-api:', JSON.stringify(requestBody, null, 2));
      
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });
      
      const responseText = await response.text();
      console.log('Response status:', response.status);
      console.log('Response body:', responseText);
      
      if (!response.ok) {
        let error;
        try {
          error = JSON.parse(responseText);
        } catch {
          error = { error: responseText || 'Ошибка создания заказа' };
        }
        console.error('Order creation failed:', error);
        throw new Error(error.error || error.message || 'Ошибка создания заказа');
      }
      
      const data = JSON.parse(responseText);
      console.log('Order created successfully:', data);
      
      // Возвращаем данные в формате, совместимом с остальным кодом
      return {
        id: data.order_id,
        order_number: data.order_number,
        sale_id: data.sale_id,
        lead_id: data.lead_id,
        total: data.total,
        ...data
      };
    } catch (err) {
      console.error('Error creating order:', err);
      throw err;
    }
  },

  async createLead(lead: Lead & { items: any[], total: number }) {
    // Используем createOrder для совместимости
    return this.createOrder(lead);
  },

  async createSale(sale: any) {
    console.log('Creating sale in database...');
    
    const supabaseAny: any = supabase;
    const { data: saleData, error: saleError } = await supabaseAny
      .from('sales')
      .insert({
        lead_id: sale.lead_id,
        stage_id: sale.stage_id || null,
        amount: sale.total || 0,
        description: sale.comment || null,
        expected_close_date: sale.expected_close_date || null,
        assigned_to: null,
      })
      .select()
      .single();
    
    if (saleError) {
      console.error('Error creating sale:', saleError);
      throw saleError;
    }
    
    // Создаем товарные позиции сделки
    if (sale.items && sale.items.length > 0) {
      const saleItems = sale.items.map((item: any) => ({
        sale_id: saleData.id,
        product_id: item.product_id || item.id,
        quantity: item.quantity || 1,
        unit_price: item.price || 0,
        discount: item.discount || 0,
      }));
      
      const { error: itemsError } = await supabaseAny
        .from('sale_items')
        .insert(saleItems);
      
      if (itemsError) {
        console.error('Error creating sale items:', itemsError);
      }
    }
    
    console.log('Sale created:', saleData.id);
    return saleData;
  },

  // Отправка сообщения в веб-чат
  async sendChatMessage(message: { name: string; email?: string; phone?: string; message: string; user_id?: string }) {
    try {
      if (!message.user_id) {
        throw new Error('User ID is required to send chat message');
      }

      // Отправляем сообщение через edge function, который сохранит его в БД и синхронизирует с CRM
      const wmasterMessageId = `${Date.now()}-${Math.random()}`;
      const { data, error } = await supabase.functions.invoke('sync-chat-messages', {
        body: {
          message: message.message,
          sender: 'user',
          userId: message.user_id,
          phone: message.phone,
          email: message.email,
          wmasterMessageId,
        },
      });

      if (error) {
        console.error('Error syncing chat message:', error);
        throw error;
      }

      return data?.data;
    } catch (error) {
      console.error('Error sending chat message:', error);
      throw error;
    }
  },

  // Получение истории сообщений чата
  async getChatMessages(userId: string) {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return { data };
    } catch (error) {
      console.error('Error getting chat messages:', error);
      throw error;
    }
  },

  // Получение заказов пользователя
  async getUserOrders(userId: string): Promise<{ data: any[] }> {
    console.log('Fetching ecommerce orders for user:', userId);
    
    try {
      const supabaseAny = supabase as any;
      
      // Get orders with delivery info
      const { data: orders, error: ordersError } = await supabaseAny
        .from('ecommerce_orders')
        .select(`
          *,
          delivery:deliveries!ecommerce_order_id(
            delivery_date,
            delivery_time,
            delivery_type,
            cost,
            status
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;
      
      if (!orders || orders.length === 0) {
        return { data: [] };
      }

      // Flatten delivery data into order object
      const ordersWithDelivery = orders.map((order: any) => {
        const delivery = order.delivery?.[0]; // Get first delivery (should be only one)
        return {
          ...order,
          delivery_date: delivery?.delivery_date,
          delivery_time: delivery?.delivery_time,
          delivery_type: delivery?.delivery_type,
          delivery_cost: delivery?.cost,
          delivery_status: delivery?.status,
          delivery: undefined // Remove nested object
        };
      });
      
      console.log(`Loaded ${ordersWithDelivery.length} ecommerce orders with delivery info`);
      return { data: ordersWithDelivery };
    } catch (error) {
      console.error('Error getting ecommerce orders:', error);
      throw error;
    }
  },

  // Получение статусов продаж из ecommerce-api
  async getSaleStages() {
    console.log('Loading sale stages via ecommerce-api...');
    
    const { apiKey, supabaseUrl } = getApiConfig();
    const API_URL = `${supabaseUrl}/ecommerce-api/reference?type=sale_stages`;
    
    try {
      const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        console.error('Failed to fetch sale stages:', response.status);
        return [];
      }

      const result = await response.json();
      console.log(`Loaded ${result.data?.length || 0} sale stages from ecommerce-api`);
      return result.data || [];
    } catch (error) {
      console.error('Error fetching sale stages:', error);
      return [];
    }
  },

  // Получение статусов доставки из ecommerce-api
  async getDeliveryStages() {
    console.log('Loading delivery stages via ecommerce-api...');
    
    const { apiKey, supabaseUrl } = getApiConfig();
    const API_URL = `${supabaseUrl}/ecommerce-api/reference?type=delivery_stages`;
    
    try {
      const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        console.error('Failed to fetch delivery stages:', response.status);
        return [];
      }

      const result = await response.json();
      console.log(`Loaded ${result.data?.length || 0} delivery stages from ecommerce-api`);
      return result.data || [];
    } catch (error) {
      console.error('Error fetching delivery stages:', error);
      return [];
    }
  },

  // Обновление статуса заказа
  async updateOrderStatus(orderId: string, status: string) {
    console.log('Updating order status:', orderId, status);
    
    const { apiKey, supabaseUrl } = getApiConfig();
    
    try {
      const response = await fetch(`${supabaseUrl}/update-order-status`, {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ order_id: orderId, status })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update order status');
      }

      const result = await response.json();
      console.log('Order status updated:', result.data);
      return result.data;
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  },

  // Создание платежа YooMoney
  async createYooMoneyPayment(paymentData: {
    amount: number;
    order_id: string;
    description: string;
    customer_email?: string;
    return_url?: string;
  }) {
    console.log('Creating YooMoney payment...');
    
    const { apiKey, supabaseUrl } = getApiConfig();
    const BASE_URL = `${supabaseUrl}/external-api`;
    
    try {
      const response = await fetch(`${BASE_URL}/create-yoomoney-payment`, {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(paymentData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create YooMoney payment');
      }

      const result = await response.json();
      console.log('YooMoney payment created:', result.data);
      return result.data;
    } catch (error) {
      console.error('Error creating YooMoney payment:', error);
      throw error;
    }
  }
};
