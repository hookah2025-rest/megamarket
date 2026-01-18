import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useNavigate } from "react-router-dom";
import { Package } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { wmasterAPI } from "@/lib/api";
import { toast } from "sonner";
import { OrdersList } from "@/components/OrdersList";

const Orders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [saleStages, setSaleStages] = useState<any[]>([]);
  const [deliveryStages, setDeliveryStages] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.user) {
        navigate('/auth');
        return;
      }

      const userData = {
        id: session.user.id, // Используем реальный Supabase Auth ID
        email: session.user.email,
        firstName: session.user.user_metadata?.first_name || '',
        lastName: session.user.user_metadata?.last_name || '',
        phone: session.user.user_metadata?.phone || ''
      };
      
      setUser(userData);
      
      // Load orders and stages
      loadOrders(userData.id);
      loadStages();
    };
    
    checkAuth();
  }, [navigate]);

  const loadStages = async () => {
    try {
      const [sales, delivery] = await Promise.all([
        wmasterAPI.getSaleStages(),
        wmasterAPI.getDeliveryStages()
      ]);
      setSaleStages(sales);
      setDeliveryStages(delivery);
    } catch (error) {
      console.error('Error loading stages:', error);
    }
  };

  const loadOrders = async (userId: string) => {
    try {
      const { data } = await wmasterAPI.getUserOrders(userId);
      setOrders(data);
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Ошибка загрузки заказов');
    } finally {
      setLoading(false);
    }
  };

  const handleOrderUpdate = () => {
    if (user?.id) {
      loadOrders(user.id);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">История заказов</h1>
            <p className="text-muted-foreground">
              Всего заказов: {orders.length}
            </p>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-48 w-full" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Package className="w-16 h-16 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">У вас пока нет заказов</h3>
                <p className="text-muted-foreground mb-6">Начните делать покупки!</p>
                <button
                  onClick={() => navigate('/catalog')}
                  className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
                >
                  Перейти в каталог
                </button>
              </CardContent>
            </Card>
          ) : (
            <OrdersList 
              orders={orders} 
              onOrderUpdate={handleOrderUpdate}
              saleStages={saleStages}
              deliveryStages={deliveryStages}
            />
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Orders;
