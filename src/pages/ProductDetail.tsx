import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { wmasterAPI } from "@/lib/api";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ShoppingCart, ArrowLeft, Package, MessageSquare, Warehouse } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCart } from "@/lib/cart";
import { toast } from "sonner";
import { useState } from "react";
import { openChatWidget } from "@/lib/chat-widget";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// Version marker to force cache invalidation
const APP_VERSION = "v2.0.0";
console.log('ProductDetail loaded, version:', APP_VERSION);

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const addItem = useCart((state) => state.addItem);
  const [selectedImage, setSelectedImage] = useState(0);
  const [warehouseDialogOpen, setWarehouseDialogOpen] = useState(false);
  const [pendingPurchase, setPendingPurchase] = useState<{ priceType: 'wholesale' | 'retail' | 'regular'; price: number } | null>(null);

  console.log('=== ProductDetail Component ===');
  console.log('Product ID from URL:', id);

  // Получаем все продукты и находим нужный
  const { data, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      console.log('Fetching all products');
      const result = await wmasterAPI.getProducts();
      console.log('Got products:', result?.products?.length);
      return result;
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Находим продукт по ID из списка всех продуктов
  const product = data?.products?.find((p: any) => p.id === id);

  // Логируем атрибуты для отладки
  if (product?.product_attribute_values) {
    console.log('=== PRODUCT ATTRIBUTES DEBUG ===');
    console.log('Product attributes array:', JSON.stringify(product.product_attribute_values, null, 2));
    console.log('First attribute keys:', Object.keys(product.product_attribute_values[0] || {}));
    product.product_attribute_values.forEach((attr: any, idx: number) => {
      console.log(`Attribute ${idx}:`, {
        attribute_name: attr.attribute_name,
        name: attr.name,
        value: attr.value,
        allKeys: Object.keys(attr)
      });
    });
  }

  const handleAddToCart = (priceType: 'wholesale' | 'retail' | 'regular', selectedPrice: number) => {
    if (!product) return;

    // Фильтруем склады с наличием товара
    const availableWarehouses = (product.warehouse_stock || []).filter((w: any) => w.quantity > 0);
    
    if (availableWarehouses.length > 1) {
      // Если товар есть на нескольких складах - показываем диалог выбора
      setPendingPurchase({ priceType, price: selectedPrice });
      setWarehouseDialogOpen(true);
    } else if (availableWarehouses.length === 1) {
      // Если товар есть только на одном складе - добавляем сразу
      const warehouse = availableWarehouses[0];
      addItem({
        id: product.id,
        name: product.name,
        price: selectedPrice,
        image: product.image_url,
        priceType,
        warehouseId: warehouse.warehouse_id,
        warehouseName: warehouse.warehouse_name,
      });
      const priceLabel = priceType === 'wholesale' ? 'по оптовой цене' : priceType === 'retail' ? 'по розничной цене' : '';
      toast.success(`${product.name} добавлен в корзину ${priceLabel} (${warehouse.warehouse_name})`);
    } else {
      // Fallback на старую логику если нет данных о складах
      addItem({
        id: product.id,
        name: product.name,
        price: selectedPrice,
        image: product.image_url,
        priceType,
        warehouseId: product.warehouse_id,
        warehouseName: product.warehouse_name,
      });
      const priceLabel = priceType === 'wholesale' ? 'по оптовой цене' : priceType === 'retail' ? 'по розничной цене' : '';
      toast.success(`${product.name} добавлен в корзину ${priceLabel}`);
    }
  };

  const handleWarehouseSelect = (warehouse: { warehouse_id: string; warehouse_name: string; quantity: number }) => {
    if (!pendingPurchase || !product) return;
    
    addItem({
      id: product.id,
      name: product.name,
      price: pendingPurchase.price,
      image: product.image_url,
      priceType: pendingPurchase.priceType,
      warehouseId: warehouse.warehouse_id,
      warehouseName: warehouse.warehouse_name,
    });
    
    const priceLabel = pendingPurchase.priceType === 'wholesale' ? 'по оптовой цене' : pendingPurchase.priceType === 'retail' ? 'по розничной цене' : '';
    toast.success(`${product.name} добавлен в корзину ${priceLabel} (${warehouse.warehouse_name})`);
    
    setWarehouseDialogOpen(false);
    setPendingPurchase(null);
  };

  const handlePreorder = async () => {
    if (product) {
      // TODO: После добавления авторизации передавать userName и userPhone
      const opened = await openChatWidget(product.id, product.name);
      if (opened) {
        toast.success('Чат открыт для оформления предзаказа');
      } else {
        toast.info('Открываем чат... Если чат не открылся, обратитесь к нам через контактную форму');
      }
    }
  };

  const hasWholesalePrice = product?.wholesale_price && product.wholesale_price > 0;
  const hasRetailPrice = product?.retail_price && product.retail_price > 0;
  const hasBothPrices = hasWholesalePrice && hasRetailPrice;
  
  // Общий остаток по всем складам или поле stock как резервный вариант
  const totalStock = product?.warehouse_stock && product.warehouse_stock.length > 0
    ? product.warehouse_stock.reduce((sum: number, ws: any) => sum + ws.quantity, 0)
    : product?.stock ?? 0;
  const isOutOfStock = totalStock <= 0;
  
  // Определяем выгодную цену (меньшую) и процент экономии
  const wholesaleIsBetter = hasBothPrices && product!.wholesale_price! < product!.retail_price!;
  const retailIsBetter = hasBothPrices && product!.retail_price! < product!.wholesale_price!;
  const savingsPercent = hasBothPrices
    ? Math.round((Math.abs(product!.retail_price! - product!.wholesale_price!) / Math.max(product!.retail_price!, product!.wholesale_price!)) * 100)
    : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 py-12">
          <div className="container mx-auto px-4">
            <div className="animate-pulse space-y-4">
              <div className="h-96 bg-muted rounded-lg" />
              <div className="h-8 bg-muted rounded w-3/4" />
              <div className="h-4 bg-muted rounded w-1/2" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Package className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-bold mb-2">Товар не найден</h2>
            <Button onClick={() => navigate('/')}>
              Вернуться в каталог
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const images = product.image_url 
    ? [product.image_url] 
    : ['/placeholder.svg'];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <Dialog open={warehouseDialogOpen} onOpenChange={setWarehouseDialogOpen}>
        <DialogContent className="sm:max-w-md bg-background">
          <DialogHeader>
            <DialogTitle>Выберите склад</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 mt-4">
            {(product?.warehouse_stock || []).filter((w: any) => w.quantity > 0).map((warehouse: any) => (
              <Button
                key={warehouse.warehouse_id}
                variant="outline"
                className="w-full justify-between h-auto py-3"
                onClick={() => handleWarehouseSelect(warehouse)}
              >
                <div className="flex items-center gap-2">
                  <Warehouse className="h-4 w-4" />
                  <span className="font-medium">{warehouse.warehouse_name}</span>
                </div>
                <Badge variant="secondary">
                  В наличии: {warehouse.quantity} шт
                </Badge>
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
      
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Назад
          </Button>

          <div className="grid md:grid-cols-2 gap-12">
            {/* Галерея изображений */}
            <div className="space-y-4">
              <Card className="overflow-hidden">
                <div className="aspect-square bg-muted relative">
                  <img
                    src={images[selectedImage]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </Card>
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                        selectedImage === index
                          ? 'border-primary'
                          : 'border-transparent hover:border-muted-foreground'
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Информация о товаре */}
            <div className="space-y-6">
              <div>
                <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
                
                {product.category_name && (
                  <p className="text-muted-foreground text-lg mb-4">Группа: {product.category_name}</p>
                )}
                
                <div className="flex items-center gap-4 flex-wrap mb-4">
                  {product.barcode && (
                    <Badge variant="outline" className="text-sm">
                      Штрихкод: {product.barcode}
                    </Badge>
                  )}
                </div>
                
                {/* Stock status - prominent display */}
                <div className="bg-muted/50 p-4 rounded-lg border-2 border-border mb-2">
                  {product.warehouse_stock && product.warehouse_stock.length > 0 ? (
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <Package className="h-6 w-6 text-green-600" />
                        <div>
                          <p className="text-sm text-muted-foreground">Остатки по складам</p>
                          <p className="text-xl font-bold text-green-600">
                            {product.warehouse_stock.reduce((sum: number, ws: any) => sum + ws.quantity, 0)} шт (всего)
                          </p>
                        </div>
                      </div>
                      <div className="space-y-2 mt-3 border-t border-border pt-3">
                        {product.warehouse_stock.map((ws: any, idx: number) => (
                          <div key={idx} className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground">{ws.warehouse_name}</span>
                            <Badge variant="secondary" className="font-mono">
                              {ws.quantity} шт
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (product.stock ?? 0) > 0 ? (
                    <div className="flex items-center gap-3">
                      <Package className="h-6 w-6 text-green-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Остаток на складе</p>
                        <p className="text-2xl font-bold text-green-600">{product.stock} шт</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <MessageSquare className="h-6 w-6 text-orange-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Статус товара</p>
                        <p className="text-xl font-bold text-orange-600">Под заказ</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                {hasBothPrices ? (
                  <>
                    <div className="bg-muted p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm text-muted-foreground">🏢 Оптовая цена</p>
                        {wholesaleIsBetter && savingsPercent > 0 && (
                          <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 text-xs">
                            -{savingsPercent}%
                          </Badge>
                        )}
                      </div>
                      <p className={`text-3xl font-bold mb-3 ${wholesaleIsBetter ? 'text-green-600 dark:text-green-500' : 'text-primary'}`}>
                        {product.wholesale_price!.toLocaleString('ru-RU')} ₽
                      </p>
                      {isOutOfStock ? (
                        <Button
                          size="lg"
                          variant="outline"
                          onClick={handlePreorder}
                          className="w-full"
                        >
                          <MessageSquare className="mr-2 h-5 w-5" />
                          Предзаказ
                        </Button>
                      ) : (
                        <Button
                          size="lg"
                          variant="outline"
                          onClick={() => handleAddToCart('wholesale', product.wholesale_price!)}
                          className="w-full"
                        >
                          <Package className="mr-2 h-5 w-5" />
                          Купить оптом
                        </Button>
                      )}
                    </div>

                    <div className="bg-muted p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm text-muted-foreground">🛍️ Розничная цена</p>
                        {retailIsBetter && savingsPercent > 0 && (
                          <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 text-xs">
                            -{savingsPercent}%
                          </Badge>
                        )}
                      </div>
                      <p className={`text-3xl font-bold mb-3 ${retailIsBetter ? 'text-green-600 dark:text-green-500' : 'text-primary'}`}>
                        {product.retail_price!.toLocaleString('ru-RU')} ₽
                      </p>
                      {isOutOfStock ? (
                        <Button
                          size="lg"
                          onClick={handlePreorder}
                          className="w-full"
                        >
                          <MessageSquare className="mr-2 h-5 w-5" />
                          Предзаказ
                        </Button>
                      ) : (
                        <Button
                          size="lg"
                          onClick={() => handleAddToCart('retail', product.retail_price!)}
                          className="w-full"
                        >
                          <ShoppingCart className="mr-2 h-5 w-5" />
                          Купить в розницу
                        </Button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      {hasRetailPrice && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Розничная цена</p>
                          <p className="text-4xl font-bold text-primary">
                            {product.retail_price!.toLocaleString('ru-RU')} ₽
                          </p>
                        </div>
                      )}
                      
                      {hasWholesalePrice && !hasRetailPrice && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Оптовая цена</p>
                          <p className="text-3xl font-bold text-primary">
                            {product.wholesale_price!.toLocaleString('ru-RU')} ₽
                          </p>
                        </div>
                      )}

                      {!hasWholesalePrice && !hasRetailPrice && product.price !== undefined && product.price > 0 && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Цена</p>
                          <p className="text-5xl font-bold text-primary">
                            {product.price.toLocaleString('ru-RU')} ₽
                          </p>
                        </div>
                      )}
                    </div>

                    {isOutOfStock ? (
                      <Button
                        size="lg"
                        onClick={handlePreorder}
                        className="w-full"
                      >
                        <MessageSquare className="mr-2 h-5 w-5" />
                        Предзаказ
                      </Button>
                    ) : (
                      <Button
                        size="lg"
                        onClick={() => {
                          const priceType = hasRetailPrice ? 'retail' : hasWholesalePrice ? 'wholesale' : 'regular';
                          const selectedPrice = hasRetailPrice ? product.retail_price! : hasWholesalePrice ? product.wholesale_price! : product.price;
                          handleAddToCart(priceType, selectedPrice);
                        }}
                        className="w-full"
                      >
                        <ShoppingCart className="mr-2 h-5 w-5" />
                        Добавить в корзину
                      </Button>
                    )}
                  </>
                )}
              </div>

            </div>
          </div>

          {/* Tabs for Description and Details */}
          {(product.description || (product.product_attribute_values && product.product_attribute_values.length > 0)) && (
            <div className="mt-8 border border-border rounded-lg p-6">
              <Tabs defaultValue="description" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="description">Описание</TabsTrigger>
                  <TabsTrigger value="details">Детали</TabsTrigger>
                </TabsList>
                
                <TabsContent value="description" className="mt-4">
                  {product.description ? (
                    <p className="text-muted-foreground leading-relaxed text-sm">
                      {product.description}
                    </p>
                  ) : (
                    <p className="text-muted-foreground text-sm">Описание отсутствует</p>
                  )}
                </TabsContent>
                
                <TabsContent value="details" className="mt-4">
                  {product.product_attribute_values && product.product_attribute_values.length > 0 ? (
                    <div className="space-y-3">
                      {product.product_attribute_values.map((attr, index) => (
                        <div
                          key={index}
                          className="flex justify-between py-3 border-b border-border last:border-0"
                        >
                          <span className="text-muted-foreground">
                            {attr.attribute_name || attr.name || 'Атрибут'}
                          </span>
                          <span className="font-medium">{attr.value}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-sm">Детали отсутствуют</p>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default ProductDetail;
