import { supabase } from "@/integrations/supabase/client";

// Функция для сохранения сообщения в БД
const saveChatMessage = async (message: string, sender: 'user' | 'assistant', userId?: string, phone?: string, email?: string) => {
  if (!userId) return;

  try {
    await supabase.functions.invoke('sync-chat-messages', {
      body: {
        message,
        sender,
        userId,
        phone,
        email,
        wmasterMessageId: `${Date.now()}-${Math.random()}`,
      }
    });
    console.log('Message saved to database');
  } catch (error) {
    console.error('Error saving message:', error);
  }
};

// Функция для открытия нашего встроенного чата с предзаполненным сообщением
export const openChatWidget = async (productId: string, productName: string, userName?: string, userPhone?: string) => {
  const productUrl = `${window.location.origin}/product/${productId}`;
  const message = `Здравствуйте, хотел бы оставить предзаказ на товар "${productName}". Ссылка: ${productUrl}`;

  console.log('Opening internal chat for product:', productName);

  // Получаем текущего пользователя
  const { data: { user } } = await supabase.auth.getUser();
  
  // Сохраняем сообщение в БД если пользователь авторизован
  if (user) {
    await saveChatMessage(message, 'user', user.id, userPhone, user.email || undefined);
  }
  
  // Отправляем событие для открытия нашего встроенного чата
  window.dispatchEvent(new CustomEvent('openInternalChat', { 
    detail: { 
      message, 
      productId, 
      productName,
      userId: user?.id
    } 
  }));
  
  return true;
};
