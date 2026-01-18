import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { OrdersList } from "@/components/OrdersList";
import { ChatHistory } from "@/components/ChatHistory";
import { useNavigate } from "react-router-dom";
import { Package, User, LogOut, Edit2, X, Check, MessageSquare } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { authStorage } from "@/lib/auth";
import { wmasterAPI } from "@/lib/api";
import { supabase } from "@/integrations/supabase/client";
import { COMPANY_ID } from "@/lib/constants";

const Account = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [supabaseUserId, setSupabaseUserId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [saleStages, setSaleStages] = useState<any[]>([]);
  const [deliveryStages, setDeliveryStages] = useState<any[]>([]);
  const [editData, setEditData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    const loadUserData = async () => {
      try {
        // Сначала проверяем РЕАЛЬНУЮ Supabase сессию (источник истины)
        const { data: { session: supabaseSession } } = await supabase.auth.getSession();
        
        if (!supabaseSession?.user) {
          // Если нет Supabase сессии - очищаем localStorage и редиректим
          localStorage.removeItem('crm_session');
          navigate('/auth');
          return;
        }

        // Устанавливаем Supabase user ID
        setSupabaseUserId(supabaseSession.user.id);

        // Загружаем профиль из БД (источник истины)
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', supabaseSession.user.id)
          .single();

        if (error) {
          console.error('Error loading profile:', error);
          toast.error('Ошибка загрузки профиля');
          setLoading(false);
          return;
        }

        // Загружаем lead_id из profiles если есть
        const leadId = profile?.lead_id || '';

        // Формируем данные пользователя из БД
        const currentUser = {
          id: supabaseSession.user.id,
          email: profile?.email || supabaseSession.user.email || '',
          firstName: profile?.first_name || '',
          lastName: profile?.last_name || '',
          phone: profile?.phone || '',
          leadId: leadId
        };

        setUser(currentUser);
        setEditData({
          firstName: currentUser.firstName,
          lastName: currentUser.lastName,
          phone: currentUser.phone,
        });

        // Обновляем localStorage на основе реальных данных из БД
        authStorage._saveSession({
          user_id: currentUser.id,
          email: currentUser.email,
          firstName: currentUser.firstName,
          lastName: currentUser.lastName,
          phone: currentUser.phone
        }, leadId);

        setLoading(false);
      } catch (error) {
        console.error('Error loading user data:', error);
        toast.error('Ошибка загрузки данных пользователя');
        setLoading(false);
      }
    };

    loadUserData();
  }, [navigate]);

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      // Валидация
      if (!editData.firstName.trim() || !editData.lastName.trim()) {
        toast.error("Имя и фамилия обязательны");
        setLoading(false);
        return;
      }

      const session = authStorage.getCurrentUser();
      if (!session) {
        toast.error("Сессия истекла");
        navigate('/auth');
        return;
      }

      // Сохраняем обновленные данные в crm_session
      authStorage._saveSession({
        user_id: session.user.user_id,
        email: session.user.email,
        firstName: editData.firstName.trim(),
        lastName: editData.lastName.trim(),
        phone: editData.phone.trim()
      }, session.lead.id);

      // Обновляем локальное состояние
      const updatedUser = {
        ...user,
        firstName: editData.firstName.trim(),
        lastName: editData.lastName.trim(),
        phone: editData.phone.trim()
      };
      
      setUser(updatedUser);
      setEditMode(false);
      toast.success("Профиль успешно обновлен");
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error(error.message || "Ошибка обновления профиля");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditData({
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      phone: user?.phone || "",
    });
    setEditMode(false);
  };

  const handleLogout = async () => {
    await authStorage.logout();
    toast.success("Вы вышли из системы");
    navigate('/');
  };

  // Загрузка заказов
  useEffect(() => {
    if (activeTab === "orders" && supabaseUserId && orders.length === 0) {
      setOrdersLoading(true);
      
      // Загружаем заказы и статусы параллельно
      Promise.all([
        wmasterAPI.getUserOrders(supabaseUserId),
        wmasterAPI.getSaleStages(),
        wmasterAPI.getDeliveryStages()
      ])
        .then(([ordersResult, stages, deliveryStagesResult]) => {
          setOrders(ordersResult.data || []);
          setSaleStages(stages || []);
          setDeliveryStages(deliveryStagesResult || []);
        })
        .catch((error) => {
          console.error("Error loading orders:", error);
          toast.error("Ошибка загрузки заказов");
        })
        .finally(() => {
          setOrdersLoading(false);
        });
    }
  }, [activeTab, supabaseUserId, orders.length]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 py-12">
          <div className="container mx-auto px-4">
            <Skeleton className="h-12 w-64 mb-8" />
            <div className="grid md:grid-cols-[250px_1fr] gap-8">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-96 w-full" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-8">Личный кабинет</h1>
          
          <div className="grid md:grid-cols-[250px_1fr] gap-8">
            {/* Sidebar */}
            <div className="bg-card p-5 rounded-lg shadow-sm h-fit">
              <nav className="flex flex-col gap-2">
                <button
                  onClick={() => setActiveTab("orders")}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left font-medium transition-all ${
                    activeTab === "orders"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  <Package className="w-5 h-5" />
                  Мои заказы
                </button>
                <button
                  onClick={() => setActiveTab("chat")}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left font-medium transition-all ${
                    activeTab === "chat"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  <MessageSquare className="w-5 h-5" />
                  История чата
                </button>
                <button
                  onClick={() => setActiveTab("profile")}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left font-medium transition-all ${
                    activeTab === "profile"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  <User className="w-5 h-5" />
                  Профиль
                </button>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-left font-medium hover:bg-destructive/10 hover:text-destructive transition-all"
                >
                  <LogOut className="w-5 h-5" />
                  Выход
                </button>
              </nav>
            </div>

            {/* Content */}
            <div>
              {activeTab === "orders" && (
                <Card>
                  <CardContent className="pt-6">
                    <h2 className="text-2xl font-bold mb-6">Мои заказы</h2>
                    {ordersLoading ? (
                      <div className="space-y-4">
                        <Skeleton className="h-32 w-full" />
                        <Skeleton className="h-32 w-full" />
                      </div>
                    ) : (
                      <OrdersList 
                        orders={orders} 
                        saleStages={saleStages}
                        deliveryStages={deliveryStages}
                      />
                    )}
                  </CardContent>
                </Card>
              )}

              {activeTab === "chat" && (
                <ChatHistory />
              )}
              
              {activeTab === "profile" && (
                <Card>
                  <CardContent className="pt-6 space-y-6">
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-2xl font-bold">Информация профиля</h2>
                      {!editMode && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditMode(true)}
                        >
                          <Edit2 className="w-4 h-4 mr-2" />
                          Редактировать
                        </Button>
                      )}
                    </div>
                    
                    {editMode ? (
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="edit-email">Email</Label>
                          <Input
                            id="edit-email"
                            type="email"
                            value={user.email}
                            disabled
                            className="bg-muted"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Email нельзя изменить
                          </p>
                        </div>
                        
                        <div>
                          <Label htmlFor="edit-firstName">Имя</Label>
                          <Input
                            id="edit-firstName"
                            value={editData.firstName}
                            onChange={(e) => setEditData({ ...editData, firstName: e.target.value })}
                            placeholder="Введите имя"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="edit-lastName">Фамилия</Label>
                          <Input
                            id="edit-lastName"
                            value={editData.lastName}
                            onChange={(e) => setEditData({ ...editData, lastName: e.target.value })}
                            placeholder="Введите фамилию"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="edit-phone">Телефон</Label>
                          <Input
                            id="edit-phone"
                            type="tel"
                            value={editData.phone}
                            onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                            placeholder="+7 (999) 123-45-67"
                          />
                        </div>

                        <div className="flex gap-3 pt-4">
                          <Button
                            onClick={handleSaveProfile}
                            disabled={loading}
                            className="flex-1"
                          >
                            <Check className="w-4 h-4 mr-2" />
                            {loading ? "Сохранение..." : "Сохранить"}
                          </Button>
                          <Button
                            variant="outline"
                            onClick={handleCancelEdit}
                            disabled={loading}
                            className="flex-1"
                          >
                            <X className="w-4 h-4 mr-2" />
                            Отмена
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Email</p>
                          <p className="font-medium">{user.email}</p>
                        </div>
                        
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Имя</p>
                          <p className="font-medium">{user.firstName || "Не указано"}</p>
                        </div>
                        
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Фамилия</p>
                          <p className="font-medium">{user.lastName || "Не указано"}</p>
                        </div>
                        
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Телефон</p>
                          <p className="font-medium">{user.phone || "Не указано"}</p>
                        </div>
                      </div>
                    )}

                    <div className="pt-4 border-t">
                      <Button 
                        onClick={handleLogout} 
                        variant="outline" 
                        className="w-full"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Выйти из системы
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Account;
