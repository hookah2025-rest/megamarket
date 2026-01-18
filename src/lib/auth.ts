import { supabase } from '@/integrations/supabase/client';

// CRM Client SDK для работы с внешним API
const API_KEY = 'crm_04e623d60a1b2843a078b86e9cff42856b8f9584acd715805620571e6a1ffc36';
const BASE_URL = 'https://beydaruokdehcicvxpgs.supabase.co';

interface CRMSession {
  user: {
    user_id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
  };
  lead: {
    id: string;
  };
}

export const authStorage = {
  /**
   * Восстановить сессию из localStorage
   */
  _restoreSession(): CRMSession | null {
    try {
      const session = localStorage.getItem('crm_session');
      if (session) {
        return JSON.parse(session);
      }
    } catch (error) {
      console.error('Session restore error:', error);
    }
    return null;
  },

  /**
   * Сохранить сессию в localStorage
   */
  _saveSession(user: any, leadId: string) {
    try {
      const session: CRMSession = {
        user: {
          user_id: user.id || user.user_id,
          email: user.email,
          first_name: user.firstName || user.first_name,
          last_name: user.lastName || user.last_name,
          phone: user.phone
        },
        lead: {
          id: leadId
        }
      };
      localStorage.setItem('crm_session', JSON.stringify(session));
    } catch (error) {
      console.error('Session save error:', error);
    }
  },

  /**
   * Получить текущего пользователя
   */
  getCurrentUser(): CRMSession | null {
    return this._restoreSession();
  },

  /**
   * Получить текущую Supabase сессию
   */
  async getSession() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // Восстанавливаем данные из crm_session если есть
        const crmSession = this._restoreSession();
        return {
          user: session.user,
          crmSession
        };
      }
      return null;
    } catch (error) {
      console.error('Get session error:', error);
      return null;
    }
  },

  /**
   * Вход через Supabase Auth (для повторного входа)
   */
  async login(email: string, password: string) {
    try {
      console.log('Attempting login via Supabase Auth for:', email);
      
      // ВСЕГДА очищаем старую сессию перед входом
      localStorage.removeItem('crm_session');
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        return { 
          success: false, 
          error: error.message || 'Ошибка входа'
        };
      }

      console.log('Login successful for user:', data.user.id);

      // Загружаем профиль из БД (источник истины)
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', data.user.id)
        .single();

      // Создаем crm_session на основе данных из БД
      if (profile) {
        this._saveSession({
          user_id: data.user.id,
          email: profile.email || data.user.email || email,
          first_name: profile.first_name,
          last_name: profile.last_name,
          phone: profile.phone
        }, profile.lead_id || '');
      }
      
      return { 
        success: true, 
        user: data.user,
        session: data.session
      };
    } catch (error: any) {
      console.error('Login error:', error);
      return { 
        success: false, 
        error: 'Ошибка соединения с сервером: ' + error.message 
      };
    }
  },

  /**
   * Регистрация нового клиента (как в новом SDK)
   */
  async register(email: string, password: string, firstName: string, lastName: string, phone?: string) {
    try {
      console.log('Attempting registration for:', email);
      
      const response = await fetch(`${BASE_URL}/functions/v1/register-client`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
        },
        body: JSON.stringify({
          email,
          password,
          firstName,
          lastName,
          phone: phone || null,
          company: `${firstName} ${lastName}`,
          description: 'Регистрация через веб-приложение',
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        console.error('Registration error:', result);
        
        if (result.error?.includes('already registered') || result.error?.includes('уже зарегистрирован')) {
          return { 
            success: false, 
            error: 'Этот email уже зарегистрирован.',
            alreadyExists: true 
          };
        }
        
        return { 
          success: false, 
          error: result.error || 'Ошибка регистрации'
        };
      }

      console.log('Registration successful:', result);

      // Сохраняем сессию в формате crm_session
      this._saveSession({
        id: result.data.user_id,
        user_id: result.data.user_id,
        email: email,
        firstName: firstName,
        lastName: lastName,
        phone: phone
      }, result.data.lead_id);

      // Автоматический вход через Supabase Auth
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        console.error('Auto-login error:', authError);
      }
      
      return { 
        success: true, 
        data: result.data,
        user: result.data,
        lead_id: result.data.lead_id
      };
    } catch (error: any) {
      console.error('Registration error:', error);
      return { 
        success: false, 
        error: 'Ошибка соединения с сервером: ' + error.message 
      };
    }
  },

  /**
   * Проверка аутентификации
   */
  isAuthenticated(): boolean {
    const session = this._restoreSession();
    return session !== null && !!session.user && !!session.user.user_id;
  },

  /**
   * Выход из системы
   */
  async logout() {
    try {
      await supabase.auth.signOut();
      localStorage.removeItem('crm_session');
      console.log('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
    }
  }
};
