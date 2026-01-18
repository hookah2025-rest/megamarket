import { useState, useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { wmasterAPI, type YooMoneySettings } from "@/lib/api";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Trash2, Warehouse, ShoppingCart, CreditCard } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useCart } from "@/lib/cart";

const Checkout = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const isSubmittingRef = useRef(false); // Защита от двойной отправки
  const [user, setUser] = useState<any>(null);
  const { items: cartItems, updateQuantity, removeItem, clearCart } = useCart();
  const [yoomoneySettings, setYoomoneySettings] = useState<YooMoneySettings | null>(null);
  const [useSavedAddress, setUseSavedAddress] = useState<boolean | null>(null);
  const [savedAddress, setSavedAddress] = useState<any>(null);
  const [deliveryTypes, setDeliveryTypes] = useState<any[]>([]);
  const [saleStages, setSaleStages] = useState<any[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    recipientName: "",
    recipientPhone: "",
    recipientEmail: "",
    deliveryAddress: "",
    city: "",
    postalCode: "",
    deliveryDate: "",
    deliveryTime: "10:00-14:00",
    deliveryType: "standard",
    deliveryCost: 500,
    deliveryNotes: "",
    paymentMethod: "card",
    saleNotes: "",
  });

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        setUser(session.user);
        const metadata = session.user.user_metadata;
        
        // Check for saved address
        if (metadata.saved_address) {
          setSavedAddress(metadata.saved_address);
        }
        
        setFormData(prev => ({
          ...prev,
          recipientName: `${metadata.first_name || ""} ${metadata.last_name || ""}`.trim(),
          recipientEmail: session.user.email || "",
          recipientPhone: metadata.phone || "",
        }));
      }
    };
    
    checkAuth();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    
    return () => subscription.unsubscribe();
  }, []);

  // Load YooMoney settings, delivery types, payment methods and sale stages
  useEffect(() => {
    const loadSettings = async () => {
      const [settings, deliveryMethods, methods, stages] = await Promise.all([
        wmasterAPI.getYooMoneySettings(),
        wmasterAPI.getDeliveryMethods(),
        wmasterAPI.getPaymentMethods(),
        wmasterAPI.getSaleStages()
      ]);
      setYoomoneySettings(settings);
      setDeliveryTypes(deliveryMethods);
      setPaymentMethods(methods);
      setSaleStages(stages);
      
      // Set default delivery type and cost from first method if available
      if (deliveryMethods.length > 0) {
        setFormData(prev => ({
          ...prev,
          deliveryType: deliveryMethods[0].id,
          deliveryCost: deliveryMethods[0].cost
        }));
      }

      // Set default payment method from first available method
      if (methods.length > 0) {
        setFormData(prev => ({
          ...prev,
          paymentMethod: methods[0].name
        }));
      }
    };
    loadSettings();
  }, []);

  const calculateTotal = () => {
    const cartTotal = cartItems.reduce((sum, item) => 
      sum + (item.price * item.quantity), 0
    );
    return cartTotal + formData.deliveryCost;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Защита от двойной отправки
    if (isSubmittingRef.current || loading) {
      console.log('Order submission blocked - already in progress');
      return;
    }

    if (!user) {
      toast.error("Войдите в систему для оформления заказа");
      navigate('/auth');
      return;
    }

    if (cartItems.length === 0) {
      toast.error("Добавьте товары в заказ");
      return;
    }

    isSubmittingRef.current = true;
    setLoading(true);

    try {
      // Проверяем наличие товаров на складах в реальном времени
      toast.info("Проверяем наличие товаров...");
      
      const itemsToCheck = cartItems.map(item => ({
        productId: item.id,
        warehouseId: item.warehouseId || '',
        quantity: item.quantity,
        name: item.name
      }));

      // Получаем первый доступный склад для товаров без указанного склада
      let defaultWarehouseId = '';
      const itemsWithoutWarehouse = itemsToCheck.filter(i => !i.warehouseId);
      if (itemsWithoutWarehouse.length > 0) {
        const warehouses = await wmasterAPI.getWarehouses();
        if (warehouses && warehouses.length > 0) {
          defaultWarehouseId = warehouses[0].id;
          itemsToCheck.forEach(item => {
            if (!item.warehouseId) {
              item.warehouseId = defaultWarehouseId;
            }
          });
        }
      }

      const stockCheck = await wmasterAPI.checkMultipleProductsStock(itemsToCheck);
      
      if (!stockCheck.allAvailable) {
        const unavailableList = stockCheck.unavailableItems
          .map(item => `• ${item.name}: запрошено ${item.requested} шт., доступно ${item.available} шт.`)
          .join('\n');
        
        toast.error(
          `Некоторые товары недоступны в запрошенном количестве:\n${unavailableList}`,
          { duration: 8000 }
        );
        isSubmittingRef.current = false;
        setLoading(false);
        return;
      }

      const allItems = cartItems.map(item => ({
        product_id: item.id,
        product_name: item.name,
        quantity: item.quantity,
        unit_price: item.price,
        price_type: item.priceType,
        warehouse_id: item.warehouseId,
        total: item.price * item.quantity,
      }));

      // Get warehouse_id from first item with warehouseId, or get first available warehouse
      let warehouseId = cartItems.find(item => item.warehouseId)?.warehouseId;
      if (!warehouseId) {
        const warehouses = await wmasterAPI.getWarehouses();
        if (warehouses && warehouses.length > 0) {
          warehouseId = warehouses[0].id;
        }
      }

      // Определяем статус продажи в зависимости от метода оплаты
      let saleStage = 'new'; // По умолчанию для наличных/перевода
      
      if (formData.paymentMethod === 'online') {
        // Для оплаты онлайн - сначала unpaid
        const unpaidStage = saleStages.find(s => s.name === 'unpaid');
        saleStage = unpaidStage?.name || 'unpaid';
      } else {
        // Для наличных/перевода - new
        const newStage = saleStages.find(s => s.name === 'new');
        saleStage = newStage?.name || 'new';
      }

      const orderData = {
        user_id: user.id,
        company: formData.recipientName,
        email: formData.recipientEmail,
        phone: formData.recipientPhone,
        address: formData.deliveryAddress,
        items: allItems,
        total: calculateTotal(),
        warehouse_id: warehouseId,
        payment_method: formData.paymentMethod,
        comment: formData.saleNotes,
        sale_stage: saleStage, // Передаем правильный статус для онлайн оплаты
        delivery: formData.deliveryDate ? {
          delivery_date: formData.deliveryDate,
          delivery_time: formData.deliveryTime,
          delivery_type: formData.deliveryType,
          cost: deliveryTypes.find(d => d.id === formData.deliveryType)?.cost || 0,
          notes: formData.deliveryNotes
        } : undefined
      };

      const order = await wmasterAPI.createOrder(orderData as any);

      // Save address to user metadata for future use
      if (user && formData.deliveryAddress) {
        await supabase.auth.updateUser({
          data: {
            saved_address: {
              address: formData.deliveryAddress,
              city: formData.city,
              postal_code: formData.postalCode
            }
          }
        });
      }

      // If payment method is online and YooMoney is enabled, create payment
      if (formData.paymentMethod === 'online' && yoomoneySettings?.is_enabled && yoomoneySettings.shop_id) {
        try {
          const payment = await wmasterAPI.createYooMoneyPayment({
            amount: calculateTotal(),
            order_id: order.id, // Используем ID заказа для отслеживания
            description: `Оплата заказа #${order.order_number || order.id}`,
            customer_email: formData.recipientEmail,
            return_url: `${window.location.origin}/thank-you?order_id=${order.id}&payment=pending`
          });

          if (payment.confirmation_url) {
            clearCart();
            // Redirect to YooMoney payment page
            window.location.href = payment.confirmation_url;
            return;
          }
        } catch (paymentError: any) {
          console.error("Error creating YooMoney payment:", paymentError);
          toast.error(`Ошибка при создании платежа: ${paymentError.message}`);
          isSubmittingRef.current = false;
          setLoading(false);
          return;
        }
      }

      clearCart();
      toast.success("Заказ успешно оформлен!");
      navigate("/thank-you");
    } catch (error: any) {
      console.error("Error creating order:", error);
      const message = error?.message || "Ошибка при оформлении заказа";
      toast.error(`Ошибка при оформлении заказа: ${message}`);
    } finally {
      isSubmittingRef.current = false;
      setLoading(false);
    }
  };

  const timeSlots = ["10:00-14:00", "14:00-18:00", "18:00-22:00"];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4 max-w-5xl">
          <h1 className="text-4xl font-bold mb-8">Оформление заказа</h1>

          {!user && (
            <Alert className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Для оформления заказа необходимо{" "}
                <Button
                  variant="link"
                  className="p-0 h-auto font-semibold"
                  onClick={() => navigate('/auth')}
                >
                  войти в систему
                </Button>
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Товары из корзины */}
            {cartItems.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5" />
                    Товары из корзины ({cartItems.length})
                  </h2>
                  
                  <div className="space-y-4">
                    {cartItems.map((item) => (
                      <div key={`${item.id}-${item.priceType}`} className="p-4 border rounded-lg bg-muted/30 flex items-center gap-4">
                        {item.image && (
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold mb-1">{item.name}</h3>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                            <Warehouse className="w-3 h-3" />
                            <span>{item.warehouseName || 'Основной склад'}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            Тип цены: {item.priceType === 'retail' ? '🛍️ Розничная' : '🏢 Оптовая'}
                          </p>
                          <p className="text-lg font-bold text-primary">
                            {item.price.toLocaleString('ru-RU')} ₽ × {item.quantity} = {(item.price * item.quantity).toLocaleString('ru-RU')} ₽
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.priceType, Math.max(1, item.quantity - 1))}
                          >
                            -
                          </Button>
                          <span className="w-12 text-center font-semibold">{item.quantity}</span>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.priceType, item.quantity + 1)}
                          >
                            +
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => removeItem(item.id, item.priceType)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Получатель */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">Данные получателя</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Имя получателя *</Label>
                    <Input
                      value={formData.recipientName}
                      onChange={(e) => setFormData({...formData, recipientName: e.target.value})}
                      required
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label>Телефон *</Label>
                    <Input
                      type="tel"
                      value={formData.recipientPhone}
                      onChange={(e) => setFormData({...formData, recipientPhone: e.target.value})}
                      required
                      className="mt-2"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      value={formData.recipientEmail}
                      onChange={(e) => setFormData({...formData, recipientEmail: e.target.value})}
                      className="mt-2"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Доставка */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">Доставка</h2>
                <div className="space-y-4">
                  {/* Saved address prompt */}
                  {savedAddress && useSavedAddress === null && (
                    <div className="p-4 bg-muted rounded-lg space-y-3">
                      <p className="font-medium">Использовать предыдущий адрес доставки?</p>
                      <div className="text-sm text-muted-foreground">
                        <p>{savedAddress.address}</p>
                        {savedAddress.city && <p>Город: {savedAddress.city}</p>}
                        {savedAddress.postal_code && <p>Индекс: {savedAddress.postal_code}</p>}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          onClick={() => {
                            setUseSavedAddress(true);
                            setFormData(prev => ({
                              ...prev,
                              deliveryAddress: savedAddress.address,
                              city: savedAddress.city || "",
                              postalCode: savedAddress.postal_code || ""
                            }));
                          }}
                        >
                          Да
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setUseSavedAddress(false)}
                        >
                          Нет, ввести новый
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Address display (read-only) when using saved address */}
                  {useSavedAddress === true && (
                    <div className="space-y-4">
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <p className="text-sm font-medium">Адрес доставки</p>
                            <p className="text-sm">{formData.deliveryAddress}</p>
                            {formData.city && <p className="text-sm text-muted-foreground">Город: {formData.city}</p>}
                            {formData.postalCode && <p className="text-sm text-muted-foreground">Индекс: {formData.postalCode}</p>}
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setUseSavedAddress(false)}
                          >
                            Изменить
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Address input fields when not using saved address */}
                  {(!savedAddress || useSavedAddress === false) && (
                    <>
                      <div>
                        <Label>Адрес доставки *</Label>
                        <Input
                          value={formData.deliveryAddress}
                          onChange={(e) => setFormData({...formData, deliveryAddress: e.target.value})}
                          placeholder="ул. Ленина, д. 10, кв. 5"
                          required
                          className="mt-2"
                        />
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label>Город</Label>
                          <Input
                            value={formData.city}
                            onChange={(e) => setFormData({...formData, city: e.target.value})}
                            className="mt-2"
                          />
                        </div>
                        <div>
                          <Label>Индекс</Label>
                          <Input
                            value={formData.postalCode}
                            onChange={(e) => setFormData({...formData, postalCode: e.target.value})}
                            className="mt-2"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <Label className="mb-2 block">Желаемая дата и время доставки</Label>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Input
                          type="date"
                          value={formData.deliveryDate}
                          onChange={(e) => setFormData({...formData, deliveryDate: e.target.value})}
                          min={new Date().toISOString().split('T')[0]}
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {timeSlots.map(slot => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setFormData({...formData, deliveryTime: slot})}
                            className={cn(
                              "p-2 rounded-lg border-2 transition-all text-sm",
                              formData.deliveryTime === slot
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/50 bg-card"
                            )}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label className="mb-2 block">Тип доставки</Label>
                    {deliveryTypes.length === 0 ? (
                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          Типы доставки не настроены в системе. Пожалуйста, обратитесь к администратору.
                        </AlertDescription>
                      </Alert>
                    ) : (
                      <div className="grid md:grid-cols-3 gap-3">
                        {deliveryTypes.map(type => (
                          <button
                            key={type.id}
                            type="button"
                            onClick={() => setFormData({
                              ...formData, 
                              deliveryType: type.id,
                              deliveryCost: type.cost
                            })}
                            className={cn(
                              "p-4 rounded-lg border-2 transition-all text-left",
                              formData.deliveryType === type.id
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/50 bg-card"
                            )}
                          >
                            <p className="font-semibold">{type.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {type.cost === 0 ? 'Бесплатно' : `${type.cost} ₽`}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <Label>Примечания к доставке</Label>
                    <Textarea
                      value={formData.deliveryNotes}
                      onChange={(e) => setFormData({...formData, deliveryNotes: e.target.value})}
                      className="mt-2"
                      rows={3}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Оплата */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">Оплата</h2>
                <div className="space-y-4">
                  <div>
                    <Label className="mb-2 block">Способ оплаты</Label>
                    {paymentMethods.length === 0 ? (
                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          Способы оплаты не настроены в системе. Пожалуйста, обратитесь к администратору.
                        </AlertDescription>
                      </Alert>
                    ) : (
                      <div className="grid md:grid-cols-3 gap-3">
                        {paymentMethods.map(method => (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => setFormData({...formData, paymentMethod: method.name})}
                            className={cn(
                              "p-4 rounded-lg border-2 transition-all",
                              formData.paymentMethod === method.name
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/50 bg-card"
                            )}
                          >
                            {method.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* YooMoney payment info */}
                  {formData.paymentMethod === 'online' && yoomoneySettings?.is_enabled && yoomoneySettings.shop_id && (
                    <div className="mt-4 p-4 bg-primary/5 rounded-lg border border-primary/20">
                      <div className="flex items-center gap-2 mb-2">
                        <CreditCard className="w-5 h-5 text-primary" />
                        <h3 className="font-semibold text-primary">Безопасная оплата через YooMoney</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        После нажатия "Оформить заказ" вы будете перенаправлены на защищённую страницу оплаты YooMoney, где можете выбрать удобный способ оплаты: банковская карта, электронный кошелёк или интернет-банкинг.
                      </p>
                    </div>
                  )}


                  <div>
                    <Label>Примечания к заказу</Label>
                    <Textarea
                      value={formData.saleNotes}
                      onChange={(e) => setFormData({...formData, saleNotes: e.target.value})}
                      className="mt-2"
                      rows={3}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Итого */}
            <Card>
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="flex justify-between text-lg">
                    <span>Товары:</span>
                    <span className="font-semibold">
                      {cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0).toLocaleString('ru-RU')} ₽
                    </span>
                  </div>
                  <div className="flex justify-between text-lg">
                    <span>Доставка:</span>
                    <span className="font-semibold">{formData.deliveryCost.toLocaleString('ru-RU')} ₽</span>
                  </div>
                  <div className="flex justify-between text-2xl font-bold pt-3 border-t">
                    <span>Итого:</span>
                    <span className="text-primary">{calculateTotal().toLocaleString('ru-RU')} ₽</span>
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full mt-6"
                  disabled={loading || cartItems.length === 0}
                >
                  {loading ? "Оформление..." : "Оформить заказ"}
                </Button>
              </CardContent>
            </Card>
          </form>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Checkout;
