import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/lib/cart";
import { wmasterAPI } from "@/lib/api";
import { Minus, Plus, Trash2, ShoppingBag, AlertTriangle, Loader2, Warehouse, RefreshCw } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface StockStatus {
  productId: string;
  warehouseId: string;
  available: number;
  isChecking: boolean;
  hasError: boolean;
}

const Cart = () => {
  const { items, updateQuantity, removeItem } = useCart();
  const total = items.reduce((sum, item) => sum + (item.price ?? 0) * item.quantity, 0);
  const navigate = useNavigate();
  const [stockStatuses, setStockStatuses] = useState<Record<string, StockStatus>>({});
  const [isCheckingStock, setIsCheckingStock] = useState(false);

  // Проверка наличия всех товаров при загрузке страницы
  useEffect(() => {
    if (items.length > 0) {
      checkAllStock();
    }
  }, []);

  const checkAllStock = async () => {
    setIsCheckingStock(true);
    const newStatuses: Record<string, StockStatus> = {};

    for (const item of items) {
      const key = `${item.id}-${item.priceType}`;
      newStatuses[key] = {
        productId: item.id,
        warehouseId: item.warehouseId || '',
        available: 0,
        isChecking: true,
        hasError: false
      };
    }
    setStockStatuses(newStatuses);

    // Получаем первый доступный склад для товаров без указанного склада
    let defaultWarehouseId = '';
    const itemsWithoutWarehouse = items.filter(i => !i.warehouseId);
    if (itemsWithoutWarehouse.length > 0) {
      const warehouses = await wmasterAPI.getWarehouses();
      if (warehouses && warehouses.length > 0) {
        defaultWarehouseId = warehouses[0].id;
      }
    }

    // Проверяем каждый товар
    const results = await Promise.all(
      items.map(async (item) => {
        const key = `${item.id}-${item.priceType}`;
        const warehouseId = item.warehouseId || defaultWarehouseId;
        
        try {
          const stock = await wmasterAPI.checkProductStock(item.id, warehouseId);
          return {
            key,
            status: {
              productId: item.id,
              warehouseId,
              available: stock.quantity,
              isChecking: false,
              hasError: false
            }
          };
        } catch (error) {
          return {
            key,
            status: {
              productId: item.id,
              warehouseId,
              available: 0,
              isChecking: false,
              hasError: true
            }
          };
        }
      })
    );

    const finalStatuses: Record<string, StockStatus> = {};
    results.forEach(r => {
      finalStatuses[r.key] = r.status;
    });
    
    setStockStatuses(finalStatuses);
    setIsCheckingStock(false);

    // Показываем предупреждение если есть проблемы с наличием
    const problemItems = results.filter(r => {
      const item = items.find(i => `${i.id}-${i.priceType}` === r.key);
      return item && r.status.available < item.quantity;
    });

    if (problemItems.length > 0) {
      toast.warning("Некоторые товары недоступны в запрошенном количестве. Проверьте корзину.");
    }
  };

  const getStockStatus = (itemId: string, priceType: string) => {
    const key = `${itemId}-${priceType}`;
    return stockStatuses[key];
  };

  const hasStockIssues = items.some(item => {
    const status = getStockStatus(item.id, item.priceType);
    return status && !status.isChecking && status.available < item.quantity;
  });

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <ShoppingBag className="w-24 h-24 text-muted-foreground/30 mx-auto mb-6" />
            <h2 className="text-3xl font-bold mb-4">Корзина пуста</h2>
            <p className="text-muted-foreground mb-8 text-lg">
              Добавьте товары из каталога
            </p>
            <Link to="/">
              <Button size="lg">Перейти в каталог</Button>
            </Link>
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
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold">Корзина</h1>
            <Button
              variant="outline"
              size="sm"
              onClick={checkAllStock}
              disabled={isCheckingStock}
            >
              {isCheckingStock ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              Проверить наличие
            </Button>
          </div>
          
          <div className="grid lg:grid-cols-[1fr_400px] gap-8">
            <div className="space-y-4">
              {items.map((item) => {
                const stockStatus = getStockStatus(item.id, item.priceType);
                const isOutOfStock = stockStatus && !stockStatus.isChecking && stockStatus.available === 0;
                const isLowStock = stockStatus && !stockStatus.isChecking && stockStatus.available > 0 && stockStatus.available < item.quantity;

                return (
                  <Card key={`${item.id}-${item.priceType}`} className={isOutOfStock ? 'border-destructive' : isLowStock ? 'border-orange-500' : ''}>
                    <CardContent className="p-6">
                      <div className="flex gap-6">
                        <div className="w-32 h-32 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                          {item.image ? (
                            <img 
                              src={item.image} 
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                              Нет фото
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <h3 className="font-bold text-lg mb-1">{item.name}</h3>
                          
                          {/* Информация о складе */}
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                            <Warehouse className="h-3 w-3" />
                            <span>{item.warehouseName || 'Основной склад'}</span>
                          </div>

                          {item.priceType !== 'regular' && (
                            <p className="text-sm text-muted-foreground mb-2">
                              {item.priceType === 'wholesale' ? '🏢 Оптовая цена' : '🛍️ Розничная цена'}
                            </p>
                          )}

                          {/* Статус наличия */}
                          {stockStatus && (
                            <div className="mb-2">
                              {stockStatus.isChecking ? (
                                <Badge variant="secondary" className="text-xs">
                                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                  Проверка...
                                </Badge>
                              ) : isOutOfStock ? (
                                <Badge variant="destructive" className="text-xs">
                                  <AlertTriangle className="h-3 w-3 mr-1" />
                                  Нет в наличии
                                </Badge>
                              ) : isLowStock ? (
                                <Badge variant="outline" className="text-xs text-orange-600 border-orange-600">
                                  <AlertTriangle className="h-3 w-3 mr-1" />
                                  Доступно только {stockStatus.available} шт.
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs text-green-600">
                                  В наличии: {stockStatus.available} шт.
                                </Badge>
                              )}
                            </div>
                          )}

                          <p className="text-2xl font-bold text-primary mb-4">
                            {(item.price ?? 0).toLocaleString('ru-RU')} ₽
                          </p>
                          
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => updateQuantity(item.id, item.priceType, item.quantity - 1)}
                              >
                                <Minus className="h-4 w-4 text-primary" />
                              </Button>
                              <span className="font-semibold min-w-[32px] text-center">
                                {item.quantity}
                              </span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => {
                                  const maxQty = stockStatus?.available || 999;
                                  if (item.quantity < maxQty) {
                                    updateQuantity(item.id, item.priceType, item.quantity + 1);
                                  } else {
                                    toast.error(`Максимум доступно: ${maxQty} шт.`);
                                  }
                                }}
                                disabled={stockStatus && !stockStatus.isChecking && item.quantity >= stockStatus.available}
                              >
                                <Plus className="h-4 w-4 text-primary" />
                              </Button>
                            </div>
                            
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeItem(item.id, item.priceType)}
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-5 w-5" />
                            </Button>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground mb-1">Сумма</p>
                          <p className="text-2xl font-bold">
                            {((item.price ?? 0) * item.quantity).toLocaleString('ru-RU')} ₽
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div>
              <Card className="sticky top-24">
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold mb-6">Итого</h2>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Товары ({items.length})</span>
                      <span>{total.toLocaleString('ru-RU')} ₽</span>
                    </div>
                    <div className="flex justify-between font-bold text-xl pt-3 border-t">
                      <span>Итого</span>
                      <span className="text-primary">{total.toLocaleString('ru-RU')} ₽</span>
                    </div>
                  </div>

                  {hasStockIssues && (
                    <div className="mb-4 p-3 bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 rounded-lg">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-orange-800 dark:text-orange-200">
                          Некоторые товары недоступны в запрошенном количестве. Измените количество или удалите товары.
                        </p>
                      </div>
                    </div>
                  )}

                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={() => navigate('/checkout')}
                    disabled={hasStockIssues || isCheckingStock}
                  >
                    {isCheckingStock ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Проверка наличия...
                      </>
                    ) : (
                      'Оформить заказ'
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Cart;