# E-Commerce API

Единый API для интеграции интернет-магазина с CRM. Все операции выполняются через один эндпоинт.

## Базовый URL

```
https://beydaruokdehcicvxpgs.supabase.co/functions/v1/ecommerce-api
```

## Аутентификация

Все запросы требуют API-ключ в заголовке:

```
x-api-key: crm_xxxxxxxxxxxxxxxx
```

---

## Эндпоинты

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/orders` | Создать заказ |
| GET | `/orders?email=...` | Получить заказы клиента |
| GET | `/reference?type=...` | Справочные данные |
| GET | `/products` | Товары с остатками |
| GET | `/warehouses` | Склады |

---

## 1. Создание заказа

### POST /orders

Создает полный заказ: ecommerce_order → sale → sale_items → stock_movements → delivery.

### Тело запроса

```json
{
  "name": "Иван Петров",
  "email": "ivan@example.com",
  "phone": "+7 999 123-45-67",
  "address": "ул. Примерная, 1",
  "city": "Москва",
  "postal_code": "123456",
  "payment_method": "cash",
  "shipping_cost": 500,
  "notes": "Комментарий к заказу",
  "items": [
    {
      "product_id": "uuid-товара",
      "quantity": 2,
      "price": 1000
    }
  ]
}
```

### Обязательные поля

- `name` - Имя клиента
- `phone` - Телефон клиента
- `items` - Массив товаров (product_id, quantity)

### Ответ

```json
{
  "success": true,
  "order_id": "uuid-заказа",
  "order_number": "ORD-1234567890",
  "sale_id": "uuid-продажи",
  "lead_id": "uuid-лида",
  "delivery_id": "uuid-доставки",
  "subtotal": 2000,
  "shipping_cost": 500,
  "total": 2500,
  "items_count": 1
}
```

### Что создается автоматически

1. **Лид** - если не найден по телефону/email
2. **ecommerce_order** - запись заказа
3. **sale** - продажа в CRM
4. **sale_items** - позиции с привязкой к складам
5. **stock_movements** - списание со склада
6. **delivery** - доставка (если указан адрес)
7. **delivery_item_pickups** - позиции для сборки

---

## 2. Получение заказов клиента

### GET /orders?email=ivan@example.com

```json
{
  "success": true,
  "orders": [
    {
      "id": "uuid",
      "order_number": "ORD-1234567890",
      "customer_name": "Иван Петров",
      "total": 2500,
      "status": "pending",
      "stage_label": "Новый",
      "created_at": "2025-12-02T20:00:00Z"
    }
  ]
}
```

---

## 3. Справочные данные

### GET /reference?type=...

#### Доступные типы

| Тип | Описание |
|-----|----------|
| `payment_methods` | Способы оплаты |
| `delivery_methods` | Способы доставки |
| `sale_stages` | Этапы продаж |
| `delivery_stages` | Этапы доставки |
| `lead_stages` | Этапы лидов |
| `warehouses` | Склады |
| `lead_sources` | Источники лидов |

### Пример: Способы оплаты

```http
GET /reference?type=payment_methods
```

```json
{
  "success": true,
  "type": "payment_methods",
  "data": [
    { "id": "uuid", "name": "cash", "label": "Наличные", "is_system": true },
    { "id": "uuid", "name": "transfer", "label": "Банковский перевод", "is_system": true },
    { "id": "uuid", "name": "online", "label": "Онлайн оплата", "is_system": true }
  ]
}
```

### Пример: Этапы продаж

```http
GET /reference?type=sale_stages
```

```json
{
  "success": true,
  "type": "sale_stages",
  "data": [
    { "id": "uuid", "name": "new", "label": "Новый", "color": "#6b7280", "is_system": true },
    { "id": "uuid", "name": "paid", "label": "Оплачен", "color": "#22c55e", "is_system": true }
  ]
}
```

---

## 4. Товары с остатками

### GET /products

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Тестовый товар",
      "sku": "SKU-001",
      "price": 1000,
      "retail_price": 1200,
      "wholesale_price": 800,
      "status": "active",
      "stock": 50,
      "warehouse_stock": [
        { "warehouse_id": "uuid", "warehouse_name": "Основной склад", "quantity": 30 },
        { "warehouse_id": "uuid", "warehouse_name": "Дополнительный", "quantity": 20 }
      ]
    }
  ]
}
```

### С фильтром по складу

```http
GET /products?warehouse_id=uuid
```

Добавляет поле `available_in_warehouse` с остатком на конкретном складе.

---

## 5. Склады

### GET /warehouses

```json
{
  "success": true,
  "data": [
    { "id": "uuid", "name": "Основной склад", "address": "ул. Складская, 1", "is_active": true }
  ]
}
```

---

## Примеры интеграции

### JavaScript

```javascript
const API_KEY = 'crm_xxxxx';
const BASE_URL = 'https://beydaruokdehcicvxpgs.supabase.co/functions/v1/ecommerce-api';

// Получить справочные данные
async function getReference(type) {
  const response = await fetch(`${BASE_URL}/reference?type=${type}`, {
    headers: { 'x-api-key': API_KEY }
  });
  return await response.json();
}

// Получить товары
async function getProducts() {
  const response = await fetch(`${BASE_URL}/products`, {
    headers: { 'x-api-key': API_KEY }
  });
  return await response.json();
}

// Создать заказ
async function createOrder(orderData) {
  const response = await fetch(`${BASE_URL}/orders`, {
    method: 'POST',
    headers: {
      'x-api-key': API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(orderData)
  });
  return await response.json();
}

// Пример использования
const paymentMethods = await getReference('payment_methods');
const products = await getProducts();

const order = await createOrder({
  name: 'Иван Петров',
  phone: '+7 999 123-45-67',
  email: 'ivan@example.com',
  address: 'ул. Примерная, 1',
  payment_method: 'cash',
  items: [
    { product_id: products.data[0].id, quantity: 1, price: products.data[0].retail_price }
  ]
});

console.log('Заказ создан:', order.order_number);
```

### PHP

```php
<?php
$apiKey = 'crm_xxxxx';
$baseUrl = 'https://beydaruokdehcicvxpgs.supabase.co/functions/v1/ecommerce-api';

function apiRequest($endpoint, $method = 'GET', $data = null) {
    global $apiKey, $baseUrl;
    
    $ch = curl_init($baseUrl . $endpoint);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'x-api-key: ' . $apiKey,
        'Content-Type: application/json'
    ]);
    
    if ($method === 'POST') {
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    }
    
    $response = curl_exec($ch);
    curl_close($ch);
    
    return json_decode($response, true);
}

// Получить способы оплаты
$paymentMethods = apiRequest('/reference?type=payment_methods');

// Получить товары
$products = apiRequest('/products');

// Создать заказ
$order = apiRequest('/orders', 'POST', [
    'name' => 'Иван Петров',
    'phone' => '+7 999 123-45-67',
    'email' => 'ivan@example.com',
    'items' => [
        ['product_id' => $products['data'][0]['id'], 'quantity' => 1, 'price' => 1000]
    ]
]);

echo "Заказ создан: " . $order['order_number'];
?>
```

---

## Коды ошибок

| Код | Описание |
|-----|----------|
| 400 | Неверные параметры запроса |
| 401 | Отсутствует или недействителен API-ключ |
| 404 | Эндпоинт не найден |
| 500 | Внутренняя ошибка сервера |

### Пример ошибки

```json
{
  "success": false,
  "error": "Stock validation failed",
  "details": [
    "Product \"Товар X\": insufficient stock. Required: 10, Available: 5"
  ]
}
```

---

## Миграция со старых API

Старые функции объединены в `ecommerce-api`:

| Старый эндпоинт | Новый эндпоинт |
|-----------------|----------------|
| `POST /ecommerce-order` | `POST /ecommerce-api/orders` |
| `GET /ecommerce-orders?customerEmail=...` | `GET /ecommerce-api/orders?email=...` |
| `GET /ecommerce-reference?type=...` | `GET /ecommerce-api/reference?type=...` |
