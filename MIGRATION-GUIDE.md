# Руководство по переносу проекта в ваш Supabase

## Шаг 1: Подготовка нового Supabase проекта

1. Откройте ваш Supabase проект: https://supabase.com/dashboard/project/beydaruokdehcicvxpgs
2. Убедитесь, что у вас есть доступ к SQL Editor

## Шаг 2: Миграция базы данных

1. В Supabase Dashboard перейдите в **SQL Editor**
2. Создайте новый запрос и вставьте содержимое файла `migration-export.sql`
3. Выполните SQL запрос
4. Проверьте, что все таблицы созданы в разделе **Database > Tables**

## Шаг 3: Настройка аутентификации

1. В Supabase Dashboard перейдите в **Authentication > Providers**
2. Включите Email provider
3. В разделе **Authentication > URL Configuration** добавьте:
   - Site URL: ваш домен приложения
   - Redirect URLs: ваш домен приложения

4. В разделе **Authentication > Email Templates** (опционально для тестирования):
   - Отключите "Confirm email" для ускорения тестирования

## Шаг 4: Секреты для Edge Functions

В Supabase Dashboard перейдите в **Project Settings > Edge Functions > Secrets** и добавьте:

```
WMASTER_API_KEY=crm_04e623d60a1b2843a078b86e9cff42856b8f9584acd715805620571e6a1ffc36
```

## Шаг 5: Деплой Edge Functions

Скопируйте следующие файлы в ваш новый проект:

1. **supabase/functions/wmaster-api/index.ts**
   - Используется для связи с внешним API Wmaster
   - Уже настроен на ваш проект ID

2. **supabase/functions/sync-chat-messages/index.ts**
   - Синхронизирует сообщения чата с CRM
   - Нужно обновить URL в коде

3. **supabase/functions/sync-crm-clients/index.ts**
   - Синхронизирует клиентов из CRM
   - Нужно обновить URL в коде

### Деплой через Supabase CLI:

```bash
# Установите Supabase CLI (если еще не установлен)
npm install -g supabase

# Войдите в аккаунт
supabase login

# Привяжите проект
supabase link --project-ref beydaruokdehcicvxpgs

# Задеплойте функции
supabase functions deploy wmaster-api
supabase functions deploy sync-chat-messages
supabase functions deploy sync-crm-clients
```

## Шаг 6: Обновите переменные окружения в новом Lovable проекте

После создания нового Lovable проекта без Cloud, подключите ваш Supabase:

1. В новом Lovable проекте откройте Settings
2. Выберите "Connect Supabase"
3. Введите данные:
   - Project URL: `https://beydaruokdehcicvxpgs.supabase.co`
   - Anon Key: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJleWRhcnVva2RlaGNpY3Z4cGdzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg2MTkwOTIsImV4cCI6MjA3NDE5NTA5Mn0.MrT4wfH67MWPldahfcolLmJmMAj1ZJVcYm0KhoOFxMk`

## Шаг 7: Перенос данных (опционально)

Если у вас есть данные в текущем проекте:

1. Экспортируйте данные из текущего Lovable Cloud:
   - Откройте Cloud tab
   - Для каждой таблицы нажмите "Export"

2. Импортируйте данные в новый проект:
   - В Supabase Dashboard перейдите в Table Editor
   - Используйте "Insert" или CSV import

## Шаг 8: Перенос кода приложения

1. Создайте новый Lovable проект
2. В Settings отключите Lovable Cloud (до начала разработки)
3. Подключите ваш Supabase (см. Шаг 6)
4. Скопируйте весь код из текущего проекта в новый

## Важные файлы для копирования:

- `src/` - вся директория с кодом приложения
- `public/` - статические файлы
- `supabase/functions/` - edge functions
- `supabase/config.toml` - конфигурация (обновите project_id)

## Проверка работоспособности

После переноса проверьте:

1. ✅ Регистрация и вход работают
2. ✅ Профиль пользователя создается автоматически
3. ✅ Чат сохраняет сообщения
4. ✅ Заявки (leads) сохраняются
5. ✅ Edge functions отвечают корректно

## Возможные проблемы

### Проблема: Ошибка "relation does not exist"
**Решение**: Убедитесь, что все таблицы созданы через SQL Editor

### Проблема: Ошибка аутентификации
**Решение**: Проверьте, что триггер `on_auth_user_created` создан корректно

### Проблема: Edge functions не работают
**Решение**: Проверьте секреты и URLs в коде функций

## Поддержка

Если возникнут проблемы при переносе, проверьте:
- Supabase Dashboard > Logs для логов базы данных
- Edge Functions > Logs для логов функций
- Browser Console для ошибок фронтенда
