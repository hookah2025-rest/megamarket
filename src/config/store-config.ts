import { getStoredSettings } from '@/lib/store-settings';

/**
 * Конфигурация магазина
 * 
 * ВАЖНО: Настройки загружаются из localStorage (вводятся при первом запуске).
 * Если настройки не найдены, используются значения по умолчанию.
 */

// Получаем сохранённые настройки
const storedSettings = getStoredSettings();

export const storeConfig = {
  // ID компании в CRM системе
  companyId: storedSettings?.companyId || 'df842c26-e144-4f99-be0f-a4263c62f6e8',
  
  // API ключ для WMaster CRM
  crmApiKey: storedSettings?.crmApiKey || 'crm_04e623d60a1b2843a078b86e9cff42856b8f9584acd715805620571e6a1ffc36',
  
  // URL API WMaster
  crmApiUrl: storedSettings?.crmApiUrl || 'https://wmaster.pro/api',
  
  // Настройки Supabase (берутся из .env, но можно переопределить)
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL || 'https://beydaruokdehcicvxpgs.supabase.co',
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJleWRhcnVva2RlaGNpY3Z4cGdzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg2MTkwOTIsImV4cCI6MjA3NDE5NTA5Mn0.MrT4wfH67MWPldahfcolLmJmMAj1ZJVcYm0KhoOFxMk',
  },
  
  // Настройки магазина
  store: {
    name: 'Мой магазин',
    description: 'Описание магазина',
    
    // Контактная информация
    phone: '+7 (xxx) xxx-xx-xx',
    email: 'info@example.com',
    address: 'г. Москва, ул. Примерная, д. 1',
    
    // Способы оплаты
    paymentMethods: {
      // YooMoney (ЮKassa)
      yoomoney: {
        enabled: false,
        shopId: '',
        secretKey: '', // ВАЖНО: Хранится только на сервере в edge functions
      },
      
      // Наличные/при получении
      cash: {
        enabled: true,
      },
      
      // Банковский перевод
      bankTransfer: {
        enabled: true,
      },
    },
    
    // Настройки доставки
    delivery: {
      // Стоимость доставки по умолчанию
      defaultCost: 500,
      
      // Бесплатная доставка от суммы
      freeDeliveryFrom: 5000,
      
      // Типы доставки
      types: {
        courier: {
          enabled: true,
          label: 'Курьерская доставка',
          cost: 500,
        },
        pickup: {
          enabled: true,
          label: 'Самовывоз',
          cost: 0,
          address: 'г. Москва, ул. Примерная, д. 1',
        },
        post: {
          enabled: true,
          label: 'Почта России',
          cost: 300,
        },
      },
    },
    
    // Настройки внешнего вида
    theme: {
      primaryColor: '#6366f1',
      secondaryColor: '#8b5cf6',
      logoUrl: '',
    },
    
    // Интеграции
    integrations: {
      // Онлайн чат
      chat: {
        enabled: true,
        provider: 'internal', // internal, jivo, etc.
      },
      
      // Аналитика
      analytics: {
        yandexMetrika: {
          enabled: false,
          counterId: '',
        },
        googleAnalytics: {
          enabled: false,
          measurementId: '',
        },
      },
    },
  },
  
  // Настройки каталога
  catalog: {
    // Показывать товары без цены
    showProductsWithoutPrice: false,
    
    // Показывать товары не в наличии
    showOutOfStock: true,
    
    // Товаров на странице
    productsPerPage: 12,
    
    // Валюта
    currency: '₽',
  },
};

// Тип для типобезопасности
export type StoreConfig = typeof storeConfig;

// Вспомогательные функции
export const getCompanyId = () => storeConfig.companyId;
export const getCrmApiKey = () => storeConfig.crmApiKey;
export const getCrmApiUrl = () => storeConfig.crmApiUrl;
