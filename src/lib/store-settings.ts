/**
 * Управление настройками магазина
 * Сохраняет и загружает настройки из localStorage
 */

const STORAGE_KEY = 'store_settings';

export interface StoreSettings {
  companyId: string;
  crmApiKey: string;
  crmApiUrl: string;
}

export const getStoredSettings = (): StoreSettings | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    
    const settings = JSON.parse(stored) as StoreSettings;
    
    // Проверяем что все поля заполнены
    if (!settings.companyId || !settings.crmApiKey || !settings.crmApiUrl) {
      return null;
    }
    
    return settings;
  } catch {
    return null;
  }
};

export const saveSettings = (settings: StoreSettings): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
};

export const clearSettings = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

export const isConfigured = (): boolean => {
  return getStoredSettings() !== null;
};
