import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle, Clock, XCircle } from "lucide-react";
import { wmasterAPI } from "@/lib/api";
import { toast } from "sonner";

const ThankYou = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id');
  const paymentParam = searchParams.get('payment');
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'success' | 'failed' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkPaymentStatus = async () => {
      if (!orderId) {
        setLoading(false);
        return;
      }

      try {
        // Получаем информацию о заказе
        const { data: orders } = await wmasterAPI.getUserOrders(orderId);
        
        if (orders && orders.length > 0) {
          const order = orders[0];
          
          // Определяем статус на основе stage заказа
          if (order.stage === 'paid') {
            setPaymentStatus('success');
          } else if (order.stage === 'unpaid') {
            setPaymentStatus('pending');
          } else if (order.stage === 'rejected') {
            setPaymentStatus('failed');
          } else if (paymentParam === 'pending') {
            // Если передан параметр payment=pending, значит возврат из YooMoney
            setPaymentStatus('pending');
          }
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
        toast.error('Ошибка при проверке статуса заказа');
      } finally {
        setLoading(false);
      }
    };

    checkPaymentStatus();
  }, [orderId, paymentParam]);

  const getContent = () => {
    if (loading) {
      return {
        icon: <Clock className="w-20 h-20 text-primary mx-auto mb-6 animate-pulse" />,
        title: "Проверяем статус заказа...",
        message: "Пожалуйста, подождите",
        showOrdersLink: false
      };
    }

    if (paymentStatus === 'success') {
      return {
        icon: <CheckCircle className="w-20 h-20 text-primary mx-auto mb-6" />,
        title: "Оплата прошла успешно!",
        message: "Ваш заказ успешно оплачен. Мы свяжемся с вами в ближайшее время для подтверждения деталей доставки.",
        showOrdersLink: true
      };
    }

    if (paymentStatus === 'pending') {
      return {
        icon: <Clock className="w-20 h-20 text-warning mx-auto mb-6" />,
        title: "Ожидается оплата",
        message: "Ваш заказ создан, но оплата еще не завершена. Вы можете завершить оплату в личном кабинете.",
        showOrdersLink: true
      };
    }

    if (paymentStatus === 'failed') {
      return {
        icon: <XCircle className="w-20 h-20 text-destructive mx-auto mb-6" />,
        title: "Оплата отменена",
        message: "Оплата не была завершена. Вы можете попробовать оплатить заказ снова в личном кабинете.",
        showOrdersLink: true
      };
    }

    // Default success message (для заказов без онлайн оплаты)
    return {
      icon: <CheckCircle className="w-20 h-20 text-primary mx-auto mb-6" />,
      title: "Спасибо за заказ!",
      message: "Ваш заказ успешно оформлен. Мы свяжемся с вами в ближайшее время для подтверждения деталей доставки.",
      showOrdersLink: true
    };
  };

  const content = getContent();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 flex items-center justify-center py-12">
        <div className="container mx-auto px-4 text-center">
          {content.icon}
          <h1 className="text-4xl font-bold mb-4">{content.title}</h1>
          <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
            {content.message}
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              to="/"
              className="inline-block bg-primary text-primary-foreground px-8 py-3 rounded-lg font-bold hover:opacity-90 transition-opacity"
            >
              На главную
            </Link>
            {content.showOrdersLink && (
              <Link
                to="/account"
                className="inline-block bg-secondary text-secondary-foreground px-8 py-3 rounded-lg font-bold hover:opacity-90 transition-opacity"
              >
                Мои заказы
              </Link>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default ThankYou;
