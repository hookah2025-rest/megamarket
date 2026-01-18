/**
 * CRM Client Integration SDK
 * Полный SDK для регистрации, входа и чата с лидами
 * 
 * @author CRM System
 * @version 1.0.0
 */

interface UserData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  company?: string;
  address?: string;
  city?: string;
  country?: string;
  description?: string;
}

interface CurrentUser {
  email: string;
  firstName: string;
  lastName: string;
  userId: string;
  leadId: string;
}

interface ChatMessage {
  id: string;
  user_id: string;
  message: string;
  sender: string;
  created_at: string;
}

export class CRMClient {
  private apiKey: string;
  private supabaseUrl: string;
  private registerEndpoint: string;
  private chatEndpoint: string;
  private currentUser: CurrentUser | null = null;
  private pollingInterval: NodeJS.Timeout | null = null;
  private lastMessageTime: string | null = null;
  private onNewMessage: ((message: ChatMessage) => void) | null = null;

  /**
   * Создание экземпляра CRM клиента
   * @param {string} apiKey - API ключ для доступа к CRM
   * @param {string} supabaseUrl - URL Supabase проекта (опционально)
   */
  constructor(apiKey: string, supabaseUrl = 'https://beydaruokdehcicvxpgs.supabase.co') {
    if (!apiKey) {
      throw new Error('API key is required');
    }

    this.apiKey = apiKey;
    this.supabaseUrl = supabaseUrl;
    this.registerEndpoint = `${supabaseUrl}/functions/v1/register-client`;
    this.chatEndpoint = `${supabaseUrl}/functions/v1/leads-chat`;
  }

  /**
   * Регистрация нового клиента
   */
  async register(userData: UserData) {
    try {
      const response = await fetch(this.registerEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey
        },
        body: JSON.stringify({
          ...userData,
          description: userData.description || 'Регистрация через SDK'
        })
      });

      const result = await response.json();

      if (result.success) {
        this.currentUser = {
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          userId: result.data.user_id,
          leadId: result.data.lead_id
        };

        // Сохраняем в localStorage
        localStorage.setItem('crmCurrentUser', JSON.stringify(this.currentUser));

        return {
          success: true,
          user: this.currentUser,
          message: result.message
        };
      }

      return {
        success: false,
        error: result.error
      };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: 'Ошибка соединения с сервером'
      };
    }
  }

  /**
   * Вход пользователя (восстановление сессии из localStorage)
   */
  login(): boolean {
    const savedUser = localStorage.getItem('crmCurrentUser');
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
      return true;
    }
    return false;
  }

  /**
   * Выход пользователя
   */
  logout() {
    this.stopPolling();
    this.currentUser = null;
    this.lastMessageTime = null;
    localStorage.removeItem('crmCurrentUser');
  }

  /**
   * Проверка авторизации
   */
  isAuthenticated(): boolean {
    return this.currentUser !== null;
  }

  /**
   * Получение текущего пользователя
   */
  getCurrentUser(): CurrentUser | null {
    return this.currentUser;
  }

  /**
   * Отправка сообщения в чат лида
   */
  async sendMessage(message: string, sender = 'user') {
    if (!this.currentUser || !this.currentUser.leadId) {
      return {
        success: false,
        error: 'Пользователь не авторизован'
      };
    }

    if (!message || message.trim().length === 0) {
      return {
        success: false,
        error: 'Сообщение не может быть пустым'
      };
    }

    try {
      const response = await fetch(this.chatEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey
        },
        body: JSON.stringify({
          action: 'send',
          lead_id: this.currentUser.leadId,
          message: message.trim(),
          sender: sender
        })
      });

      const result = await response.json();

      if (result.success) {
        return {
          success: true,
          message: result.message
        };
      }

      return {
        success: false,
        error: result.error || 'Ошибка отправки сообщения'
      };
    } catch (error) {
      console.error('Send message error:', error);
      return {
        success: false,
        error: 'Ошибка соединения с сервером'
      };
    }
  }

  /**
   * Получение истории сообщений
   */
  async getHistory(limit = 50) {
    if (!this.currentUser || !this.currentUser.leadId) {
      return {
        success: false,
        error: 'Пользователь не авторизован',
        messages: []
      };
    }

    try {
      const response = await fetch(this.chatEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey
        },
        body: JSON.stringify({
          action: 'history',
          lead_id: this.currentUser.leadId,
          limit: limit
        })
      });

      const result = await response.json();

      if (result.success) {
        // Обновляем время последнего сообщения
        if (result.messages && result.messages.length > 0) {
          const lastMsg = result.messages[result.messages.length - 1];
          this.lastMessageTime = lastMsg.created_at;
        }

        return {
          success: true,
          messages: result.messages || [],
          count: result.count || 0
        };
      }

      return {
        success: false,
        error: result.error || 'Ошибка загрузки истории',
        messages: []
      };
    } catch (error) {
      console.error('Get history error:', error);
      return {
        success: false,
        error: 'Ошибка соединения с сервером',
        messages: []
      };
    }
  }

  /**
   * Проверка новых сообщений (однократно)
   */
  async pollMessages() {
    if (!this.currentUser || !this.currentUser.leadId) {
      return {
        success: false,
        error: 'Пользователь не авторизован',
        messages: []
      };
    }

    try {
      const body: any = {
        action: 'poll',
        lead_id: this.currentUser.leadId
      };

      if (this.lastMessageTime) {
        body.since = this.lastMessageTime;
      }

      const response = await fetch(this.chatEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey
        },
        body: JSON.stringify(body)
      });

      const result = await response.json();

      if (result.success) {
        // Обновляем время последнего сообщения
        if (result.messages && result.messages.length > 0) {
          const lastMsg = result.messages[result.messages.length - 1];
          this.lastMessageTime = lastMsg.created_at;
        }

        return {
          success: true,
          messages: result.messages || [],
          count: result.count || 0
        };
      }

      return {
        success: false,
        error: result.error || 'Ошибка polling',
        messages: []
      };
    } catch (error) {
      console.error('Poll messages error:', error);
      return {
        success: false,
        error: 'Ошибка соединения с сервером',
        messages: []
      };
    }
  }

  /**
   * Запуск автоматической проверки новых сообщений
   */
  startPolling(callback: (message: ChatMessage) => void, interval = 3000) {
    if (this.pollingInterval) {
      this.stopPolling();
    }

    this.onNewMessage = callback;

    this.pollingInterval = setInterval(async () => {
      const result = await this.pollMessages();
      
      if (result.success && result.messages && result.messages.length > 0) {
        // Вызываем callback для каждого нового сообщения
        if (this.onNewMessage && typeof this.onNewMessage === 'function') {
          result.messages.forEach((message: ChatMessage) => {
            this.onNewMessage!(message);
          });
        }
      }
    }, interval);
  }

  /**
   * Остановка автоматической проверки новых сообщений
   */
  stopPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }
}
