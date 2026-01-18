# Конфигурация магазина

Этот файл описывает, как настроить магазин для конкретного клиента при деплое.

## Файлы конфигурации

### `src/config/store-config.ts`

Основной конфигурационный файл магазина. При деплое нового магазина:

1. Откройте файл `src/config/store-config.ts`
2. Измените значения согласно требованиям клиента
3. Сохраните изменения
4. Задеплойте проект

## Параметры конфигурации

### Основные настройки

```typescript
companyId: 'uuid-компании'  // ID компании из CRM системы
crmApiKey: 'ваш-api-ключ'   // API ключ для подключения к CRM
crmApiUrl: 'url-api'         // URL API CRM системы
```

### Настройки магазина

```typescript
store: {
  name: 'Название магазина',
  description: 'Описание',
  phone: 'Телефон',
  email: 'Email',
  address: 'Адрес',
}
```

### Способы оплаты

```typescript
paymentMethods: {
  yoomoney: {
    enabled: true/false,
    shopId: 'id-магазина',
    // secretKey хранится в Supabase Edge Function secrets
  },
  cash: {
    enabled: true/false,
  },
  bankTransfer: {
    enabled: true/false,
  },
}
```

### Настройки доставки

```typescript
delivery: {
  defaultCost: 500,           // Стоимость по умолчанию
  freeDeliveryFrom: 5000,     // Бесплатная доставка от суммы
  types: {
    courier: { ... },
    pickup: { ... },
    post: { ... },
  },
}
```

### Внешний вид

```typescript
theme: {
  primaryColor: '#6366f1',    // Основной цвет
  secondaryColor: '#8b5cf6',  // Дополнительный цвет
  logoUrl: 'url-логотипа',    // URL логотипа
}
```

### Интеграции

```typescript
integrations: {
  chat: {
    enabled: true,
    provider: 'internal',      // internal, jivo, etc.
  },
  analytics: {
    yandexMetrika: { ... },
    googleAnalytics: { ... },
  },
}
```

### Настройки каталога

```typescript
catalog: {
  showProductsWithoutPrice: false,  // Показывать товары без цены
  showOutOfStock: true,             // Показывать товары не в наличии
  productsPerPage: 12,              // Товаров на странице
  currency: '₽',                    // Символ валюты
}
```

## Безопасность

⚠️ **ВАЖНО**: 

- `crmApiKey` в этом файле будет виден в клиентском коде
- Используйте только для публичных операций
- Секретные ключи (например, YooMoney secretKey) храните в Supabase Edge Function secrets
- Для каждого магазина используйте отдельный API ключ с ограниченными правами

## Переменные окружения (.env)

Некоторые настройки можно также задавать через `.env` файл:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Пример деплоя

1. Склонируйте репозиторий
2. Отредактируйте `src/config/store-config.ts`
3. Создайте `.env` файл с нужными переменными (опционально)
4. Запустите `npm install`
5. Запустите `npm run build`
6. Задеплойте содержимое папки `dist`

## Поддержка нескольких магазинов

Если нужно развернуть несколько магазинов на одном проекте:

1. Создайте файлы `store-config-1.ts`, `store-config-2.ts` и т.д.
2. В основном `store-config.ts` импортируйте нужный конфиг в зависимости от домена:

```typescript
const configs = {
  'shop1.example.com': config1,
  'shop2.example.com': config2,
};

export const storeConfig = configs[window.location.hostname] || config1;
```
