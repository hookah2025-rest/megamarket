import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { saveSettings, StoreSettings } from "@/lib/store-settings";
import { Settings, Key, Building2, Globe } from "lucide-react";

interface SetupWizardProps {
  onComplete: () => void;
}

export const SetupWizard = ({ onComplete }: SetupWizardProps) => {
  const [settings, setSettings] = useState<StoreSettings>({
    companyId: "",
    crmApiKey: "",
    crmApiUrl: "https://wmaster.pro/api",
  });
  const [errors, setErrors] = useState<Partial<StoreSettings>>({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = (): boolean => {
    const newErrors: Partial<StoreSettings> = {};
    
    if (!settings.companyId.trim()) {
      newErrors.companyId = "Введите Company ID";
    }
    
    if (!settings.crmApiKey.trim()) {
      newErrors.crmApiKey = "Введите API ключ";
    }
    
    if (!settings.crmApiUrl.trim()) {
      newErrors.crmApiUrl = "Введите API URL";
    } else {
      try {
        new URL(settings.crmApiUrl);
      } catch {
        newErrors.crmApiUrl = "Некорректный URL";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    setIsLoading(true);
    
    try {
      saveSettings(settings);
      onComplete();
    } catch (error) {
      console.error("Error saving settings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Settings className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">Настройка магазина</CardTitle>
          <CardDescription>
            Введите данные для подключения к CRM системе
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="companyId" className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Company ID
              </Label>
              <Input
                id="companyId"
                type="text"
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                value={settings.companyId}
                onChange={(e) => setSettings({ ...settings, companyId: e.target.value })}
                className={errors.companyId ? "border-destructive" : ""}
              />
              {errors.companyId && (
                <p className="text-sm text-destructive">{errors.companyId}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="crmApiKey" className="flex items-center gap-2">
                <Key className="h-4 w-4" />
                API ключ
              </Label>
              <Input
                id="crmApiKey"
                type="password"
                placeholder="crm_xxxxxxxxxxxxxxxxxxxxx"
                value={settings.crmApiKey}
                onChange={(e) => setSettings({ ...settings, crmApiKey: e.target.value })}
                className={errors.crmApiKey ? "border-destructive" : ""}
              />
              {errors.crmApiKey && (
                <p className="text-sm text-destructive">{errors.crmApiKey}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="crmApiUrl" className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                API URL
              </Label>
              <Input
                id="crmApiUrl"
                type="url"
                placeholder="https://wmaster.pro/api"
                value={settings.crmApiUrl}
                onChange={(e) => setSettings({ ...settings, crmApiUrl: e.target.value })}
                className={errors.crmApiUrl ? "border-destructive" : ""}
              />
              {errors.crmApiUrl && (
                <p className="text-sm text-destructive">{errors.crmApiUrl}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Сохранение..." : "Сохранить и продолжить"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
