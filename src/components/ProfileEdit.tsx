import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { wmasterAPI } from "@/lib/api";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { Loader2 } from "lucide-react";

interface ProfileEditProps {
  user: SupabaseUser;
  profile: any;
  setProfile: (profile: any) => void;
}

export const ProfileEdit = ({ user, profile, setProfile }: ProfileEditProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
  });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Обновляем профиль в магазине
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          phone: formData.phone,
        })
        .eq('id', user.id);

      if (profileError) throw profileError;

      setProfile({
        ...profile,
        full_name: formData.full_name,
        phone: formData.phone,
      });

      setIsEditing(false);
      toast.success("Профиль успешно обновлен");
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error("Ошибка при обновлении профиля");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      full_name: profile?.full_name || '',
      phone: profile?.phone || '',
    });
    setIsEditing(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Анкета</h2>
        {!isEditing && (
          <Button onClick={() => setIsEditing(true)}>
            Редактировать
          </Button>
        )}
      </div>
      
      <div className="space-y-4">
        <div>
          <Label className="text-sm font-medium text-muted-foreground">
            Email
          </Label>
          <p className="text-lg mt-1">{user?.email || '-'}</p>
        </div>
        
        <div>
          <Label htmlFor="full_name" className="text-sm font-medium text-muted-foreground">
            Полное имя
          </Label>
          {isEditing ? (
            <Input
              id="full_name"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="mt-1"
            />
          ) : (
            <p className="text-lg mt-1">{profile?.full_name || '-'}</p>
          )}
        </div>
        
        <div>
          <Label htmlFor="phone" className="text-sm font-medium text-muted-foreground">
            Телефон
          </Label>
          {isEditing ? (
            <Input
              id="phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+7 (___) ___-__-__"
              className="mt-1"
            />
          ) : (
            <p className="text-lg mt-1">{profile?.phone || '-'}</p>
          )}
        </div>

        {isEditing && (
          <div className="flex gap-2 pt-4">
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Сохранить
            </Button>
            <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
              Отмена
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
