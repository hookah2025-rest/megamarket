import { useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { Package, Calendar, CreditCard, ChevronDown, RefreshCw, X } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { wmasterAPI } from "@/lib/api";
import { toast } from "sonner";

interface OrdersListProps {
  orders: any[];
  onOrderUpdate?: () => void;
  saleStages?: any[];
  deliveryStages?: any[];
}

export const OrdersList = ({ orders, onOrderUpdate, saleStages = [], deliveryStages = [] }: OrdersListProps) => {
  const [openOrders, setOpenOrders] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<string | null>(null);

  const toggleOrder = (orderId: string) => {
    setOpenOrders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(orderId)) {
        newSet.delete(orderId);
      } else {
        newSet.add(orderId);
      }
      return newSet;
    });
  };

  const handleRetryPayment = async (order: any) => {
    setLoading(order.id);
    try {
      const payment = await wmasterAPI.createYooMoneyPayment({
        amount: order.total,
        order_id: order.order_number || order.id,
        description: `Оплата заказа #${order.order_number || order.id}`,
        customer_email: order.customer_email,
        return_url: `${window.location.origin}/thank-you?order_id=${order.id}`
      });

      if (payment.confirmation_url) {
        window.location.href = payment.confirmation_url;
      }
    } catch (error: any) {
      console.error('Error retrying payment:', error);
      toast.error('Ошибка при создании платежа');
    } finally {
      setLoading(null);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setLoading(orderId);
    try {
      await wmasterAPI.updateOrderStatus(orderId, 'rejected');
      toast.success('Заказ отменен');
      onOrderUpdate?.();
      window.location.reload();
    } catch (error: any) {
      console.error('Error canceling order:', error);
      toast.error('Ошибка при отмене заказа');
    } finally {
      setLoading(null);
    }
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Пока нет заказов</h3>
        <p className="text-muted-foreground">
          Ваши заказы будут отображаться здесь после оформления
        </p>
      </div>
    );
  }

  const getPaymentStatusBadge = (stageName: string) => {
    const stageInfo = saleStages.find(s => s.name === stageName);
    
    if (stageInfo) {
      const variant = stageInfo.is_final ? "outline" : "default";
      return (
        <Badge variant={variant} style={{ backgroundColor: stageInfo.color }}>
          💳 {stageInfo.label}
        </Badge>
      );
    }

    // Fallback для старых статусов
    const fallbackMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      new: { label: "💳 Новый", variant: "default" },
      unpaid: { label: "💳 Не оплачен", variant: "secondary" },
      paid: { label: "💳 Оплачен", variant: "outline" },
      rejected: { label: "💳 Отменен", variant: "destructive" },
    };

    const statusInfo = fallbackMap[stageName] || { label: `💳 ${stageName}`, variant: "default" as const };
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  const getDeliveryStatusBadge = (stageName: string) => {
    const stageInfo = deliveryStages.find(s => s.name === stageName);
    
    if (stageInfo) {
      const variant = stageInfo.is_final ? "outline" : "default";
      return (
        <Badge variant={variant} style={{ backgroundColor: stageInfo.color }}>
          📦 {stageInfo.label}
        </Badge>
      );
    }

    // Fallback для старых статусов
    const fallbackMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      pending: { label: "📦 Ожидает", variant: "default" },
      processing: { label: "📦 Обработка", variant: "secondary" },
      shipped: { label: "📦 Отправлен", variant: "secondary" },
      in_transit: { label: "📦 В пути", variant: "secondary" },
      delivered: { label: "📦 Доставлен", variant: "outline" },
      cancelled: { label: "📦 Отменен", variant: "destructive" },
    };

    const statusInfo = fallbackMap[stageName] || { label: `📦 ${stageName}`, variant: "default" as const };
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  return (
    <div className="space-y-4">
      {orders.map((order: any) => {
        const isOpen = openOrders.has(order.id);
        
        return (
          <Card key={order.id}>
            <CardContent className="p-6">
              <Collapsible open={isOpen} onOpenChange={() => toggleOrder(order.id)}>
                {/* Компактная строка заказа */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span className="whitespace-nowrap">
                        {format(new Date(order.created_at), "d MMMM yyyy", { locale: ru })}
                      </span>
                    </div>
                    
                    <div className="font-semibold truncate">
                      Заказ #{order.order_number || order.id.slice(0, 8)}
                    </div>
                    
                    <div className="flex gap-2">
                      {getPaymentStatusBadge(order.stage || order.status)}
                      {(order.delivery_status || order.stage) && getDeliveryStatusBadge(order.delivery_status || 'pending')}
                    </div>
                    
                    <div className="font-bold ml-auto whitespace-nowrap">
                      {(order.total || 0).toLocaleString('ru-RU')} ₽
                    </div>
                  </div>
                  
                  <CollapsibleTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2">
                      {isOpen ? "Скрыть" : "Подробнее"}
                      <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </Button>
                  </CollapsibleTrigger>
                </div>

                {/* Развернутая информация */}
                <CollapsibleContent>
                  <div className="mt-4 pt-4 border-t space-y-4">
                {order.items && order.items.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Товары:</p>
                    {order.items.map((item: any, index: number) => {
                      const itemName = item.product_name || item.name || 'Товар';
                      const itemPrice = item.unit_price || item.price || 0;
                      const priceType = item.price_type || item.priceType;
                      
                      return (
                        <div key={index} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">
                            {itemName} x {item.quantity}
                            {priceType && ` (${priceType === 'wholesale' ? 'опт' : 'розница'})`}
                          </span>
                          <span>{(itemPrice * item.quantity).toLocaleString('ru-RU')} ₽</span>
                        </div>
                      );
                    })}
                    {order.delivery_cost > 0 && (
                      <div className="flex justify-between text-sm pt-2 border-t">
                        <span className="text-muted-foreground">Доставка</span>
                        <span>{order.delivery_cost.toLocaleString('ru-RU')} ₽</span>
                      </div>
                    )}
                  </div>
                )}

                    {(order.customer_address || order.address) && (
                      <div className="text-sm">
                        <span className="text-muted-foreground">Адрес доставки: </span>
                        <span>{order.customer_address || order.address}</span>
                      </div>
                    )}

                    {order.delivery_date && (
                      <div className="text-sm">
                        <span className="text-muted-foreground">Дата доставки: </span>
                        <span>{format(new Date(order.delivery_date), "d MMMM yyyy", { locale: ru })}</span>
                        {order.delivery_time && <span className="ml-2">{order.delivery_time}</span>}
                      </div>
                    )}

                    {order.delivery_type && (
                      <div className="text-sm">
                        <span className="text-muted-foreground">Тип доставки: </span>
                        <span>
                          {order.delivery_type === 'standard' && 'Стандартная'}
                          {order.delivery_type === 'express' && 'Экспресс'}
                          {order.delivery_type === 'pickup' && 'Самовывоз'}
                        </span>
                      </div>
                    )}

                    {(order.order_notes || order.notes || order.comment) && (
                      <div className="text-sm">
                        <span className="text-muted-foreground">Комментарий: </span>
                        <span>{order.order_notes || order.notes || order.comment}</span>
                      </div>
                    )}

                    {/* Кнопки управления заказом */}
                    <div className="flex gap-2 pt-4 border-t">
                      {order.stage === 'unpaid' && (
                        <Button
                          onClick={() => handleRetryPayment(order)}
                          disabled={loading === order.id}
                          size="sm"
                          className="gap-2"
                        >
                          <RefreshCw className={`w-4 h-4 ${loading === order.id ? 'animate-spin' : ''}`} />
                          Повторить оплату
                        </Button>
                      )}
                      {order.stage !== 'rejected' && order.stage !== 'delivered' && (
                        <Button
                          onClick={() => handleCancelOrder(order.id)}
                          disabled={loading === order.id}
                          variant="destructive"
                          size="sm"
                          className="gap-2"
                        >
                          <X className="w-4 h-4" />
                          Отменить заказ
                        </Button>
                      )}
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
