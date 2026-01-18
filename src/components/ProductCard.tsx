import { Button } from "./ui/button";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Badge } from "./ui/badge";
import { ShoppingCart, Package, Heart, MessageSquare, Warehouse } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useFavorites } from "@/lib/favorites";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { openChatWidget } from "@/lib/chat-widget";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { useState } from "react";

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  image?: string;
  category?: string;
  wholesalePrice?: number;
  retailPrice?: number;
  stock?: number;
  warehouseId?: string;
  warehouseName?: string;
  warehouseStock?: Array<{
    warehouse_id: string;
    warehouse_name: string;
    quantity: number;
  }>;
}

export const ProductCard = ({ id, name, price, image, category, wholesalePrice, retailPrice, stock, warehouseId, warehouseName, warehouseStock }: ProductCardProps) => {
  const addItem = useCart((state) => state.addItem);
  const { toggleFavorite, isFavorite } = useFavorites();
  const navigate = useNavigate();
  const isInFavorites = isFavorite(id);
  const [warehouseDialogOpen, setWarehouseDialogOpen] = useState(false);
  const [pendingPurchase, setPendingPurchase] = useState<{ priceType: 'wholesale' | 'retail' | 'regular'; price: number } | null>(null);

  // Вычисляем общий остаток по всем складам
  const totalStock = (warehouseStock || []).reduce((sum, w) => sum + (w.quantity || 0), 0);
  const actualStock = stock !== undefined ? stock : totalStock;

  const handleAddToCart = (e: React.MouseEvent, priceType: 'wholesale' | 'retail' | 'regular', selectedPrice: number) => {
    e.stopPropagation();
    
    // Проверяем наличие товара
    if (actualStock === 0) {
      toast.error("Товар отсутствует на складе");
      return;
    }
    
    // Фильтруем склады с наличием товара
    const availableWarehouses = (warehouseStock || []).filter(w => w.quantity > 0);
    
    if (availableWarehouses.length > 1) {
      // Если товар есть на нескольких складах - показываем диалог выбора
      setPendingPurchase({ priceType, price: selectedPrice });
      setWarehouseDialogOpen(true);
    } else if (availableWarehouses.length === 1) {
      // Если товар есть только на одном складе - добавляем сразу
      const warehouse = availableWarehouses[0];
      addItem({ 
        id, 
        name, 
        price: selectedPrice, 
        image, 
        priceType, 
        warehouseId: warehouse.warehouse_id, 
        warehouseName: warehouse.warehouse_name 
      });
      
      const priceLabel = priceType === 'wholesale' ? 'оптовой цене' : priceType === 'retail' ? 'розничной цене' : '';
      toast.success(`${name} добавлен в корзину${priceLabel ? ' по ' + priceLabel : ''} (${warehouse.warehouse_name})`);
    } else if (warehouseId) {
      // Fallback на старую логику если нет данных о складах но есть warehouseId
      addItem({ id, name, price: selectedPrice, image, priceType, warehouseId, warehouseName });
      
      const priceLabel = priceType === 'wholesale' ? 'оптовой цене' : priceType === 'retail' ? 'розничной цене' : '';
      toast.success(`${name} добавлен в корзину${priceLabel ? ' по ' + priceLabel : ''}`);
    } else {
      toast.error("Не удалось определить склад для товара");
    }
  };

  const handleWarehouseSelect = (warehouse: { warehouse_id: string; warehouse_name: string; quantity: number }) => {
    if (!pendingPurchase) return;
    
    addItem({ 
      id, 
      name, 
      price: pendingPurchase.price, 
      image, 
      priceType: pendingPurchase.priceType, 
      warehouseId: warehouse.warehouse_id, 
      warehouseName: warehouse.warehouse_name 
    });
    
    const priceLabel = pendingPurchase.priceType === 'wholesale' ? 'оптовой цене' : pendingPurchase.priceType === 'retail' ? 'розничной цене' : '';
    toast.success(`${name} добавлен в корзину${priceLabel ? ' по ' + priceLabel : ''} (${warehouse.warehouse_name})`);
    
    setWarehouseDialogOpen(false);
    setPendingPurchase(null);
  };

  const handleViewDetails = () => {
    navigate(`/product/${id}`);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite({ id, name, price, image, category, wholesalePrice, retailPrice, stock });
    toast.success(isInFavorites ? 'Удалено из избранного' : 'Добавлено в избранное');
  };

  const handlePreorder = async (e: React.MouseEvent) => {
    e.stopPropagation();
    // TODO: После добавления авторизации передавать userName и userPhone
    const opened = await openChatWidget(id, name);
    if (opened) {
      toast.success('Чат открыт для оформления предзаказа');
    } else {
      toast.info('Открываем чат... Если чат не открылся, обратитесь к нам через контактную форму');
    }
  };

  const hasWholesalePrice = wholesalePrice && wholesalePrice > 0;
  const hasRetailPrice = retailPrice && retailPrice > 0;
  const hasBothPrices = hasWholesalePrice && hasRetailPrice;
  const isOutOfStock = actualStock === 0;
  
  // Определяем выгодную цену (меньшую) и процент экономии
  const wholesaleIsBetter = hasBothPrices && wholesalePrice! < retailPrice!;
  const retailIsBetter = hasBothPrices && retailPrice! < wholesalePrice!;
  const savingsPercent = hasBothPrices
    ? Math.round((Math.abs(retailPrice! - wholesalePrice!) / Math.max(retailPrice!, wholesalePrice!)) * 100)
    : 0;

  return (
    <>
      <Dialog open={warehouseDialogOpen} onOpenChange={setWarehouseDialogOpen}>
        <DialogContent className="sm:max-w-md bg-background">
          <DialogHeader>
            <DialogTitle>Выберите склад</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 mt-4">
            {(warehouseStock || []).filter(w => w.quantity > 0).map((warehouse) => (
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

      <Card className="overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group border h-full flex flex-col min-h-[380px]">
      <CardHeader className="p-0 relative" onClick={handleViewDetails}>
        <div className="aspect-square bg-muted relative overflow-hidden">
          {image ? (
            <img 
              src={image} 
              alt={name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              Нет фото
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 bg-background/80 hover:bg-background backdrop-blur-sm"
          onClick={handleToggleFavorite}
        >
          <Heart 
            className={`h-5 w-5 ${isInFavorites ? 'fill-red-500 text-red-500' : ''}`}
          />
        </Button>
      </CardHeader>
      <CardContent className="p-3 sm:p-4 flex-1 flex flex-col">
        {category && (
          <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wide mb-1 truncate">{category}</p>
        )}
        <h3 
          className="font-semibold text-xs sm:text-sm md:text-base mb-2 line-clamp-2 cursor-pointer hover:text-primary transition-colors flex-1 min-h-[2.5rem]" 
          onClick={handleViewDetails}
        >
          {name}
        </h3>
        
        {/* Warehouse indicator */}
        {warehouseName && (
          <div className="flex items-center gap-1 text-[10px] sm:text-xs text-muted-foreground mb-2">
            <Warehouse className="h-3 w-3" />
            <span>{warehouseName}</span>
          </div>
        )}
        
        {/* Stock indicator */}
        <div className="mb-2">
          {actualStock > 0 ? (
            <Badge variant="secondary" className="text-[10px] sm:text-xs">
              В наличии: {actualStock} шт
            </Badge>
          ) : (
            <Badge variant="outline" className="text-[10px] sm:text-xs text-orange-600 border-orange-600">
              Нет в наличии
            </Badge>
          )}
        </div>
        
        <div className="space-y-2 mt-auto">
          {isOutOfStock ? (
            <Button 
              onClick={handlePreorder}
              variant="outline"
              className="w-full"
              size="sm"
            >
              <MessageSquare className="h-3 w-3 mr-1" />
              Предзаказ
            </Button>
          ) : hasBothPrices ? (
            <>
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex-1 flex items-center gap-1 min-w-0">
                  <div className="min-w-0 flex-shrink">
                    <span className="text-[10px] sm:text-xs text-muted-foreground block">Оптовая:</span>
                    <span className={`font-bold text-xs sm:text-sm md:text-base ${wholesaleIsBetter ? 'text-green-600 dark:text-green-500' : ''} block truncate`}>
                      {wholesalePrice!.toLocaleString('ru-RU')} ₽
                    </span>
                  </div>
                  {wholesaleIsBetter && savingsPercent > 0 && (
                    <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 text-[10px] px-1 py-0 flex-shrink-0">
                      -{savingsPercent}%
                    </Badge>
                  )}
                </div>
                <Button 
                  onClick={(e) => handleAddToCart(e, 'wholesale', wholesalePrice!)}
                  size="sm"
                  variant="outline"
                  className="h-8 gap-1 flex-shrink-0 text-[10px] sm:text-xs px-2"
                >
                  <Package className="h-3 w-3" />
                  <span>Оптом</span>
                </Button>
              </div>
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex-1 flex items-center gap-1 min-w-0">
                  <div className="min-w-0 flex-shrink">
                    <span className="text-[10px] sm:text-xs text-muted-foreground block">Розничная:</span>
                    <span className={`font-bold text-xs sm:text-sm md:text-base ${retailIsBetter ? 'text-green-600 dark:text-green-500' : ''} block truncate`}>
                      {retailPrice!.toLocaleString('ru-RU')} ₽
                    </span>
                  </div>
                  {retailIsBetter && savingsPercent > 0 && (
                    <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 text-[10px] px-1 py-0 flex-shrink-0">
                      -{savingsPercent}%
                    </Badge>
                  )}
                </div>
                <Button 
                  onClick={(e) => handleAddToCart(e, 'retail', retailPrice!)}
                  size="sm"
                  className="h-8 gap-1 flex-shrink-0 text-[10px] sm:text-xs px-2"
                >
                  <ShoppingCart className="h-3 w-3" />
                  <span>Розница</span>
                </Button>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <p className="text-base sm:text-lg md:text-xl font-bold truncate flex-1">{(price ?? 0).toLocaleString('ru-RU')} ₽</p>
              <Button 
                onClick={(e) => handleAddToCart(e, 'regular', price)}
                size="sm"
                className="h-8 gap-1 flex-shrink-0 text-[10px] sm:text-xs px-2"
              >
                {hasWholesalePrice ? (
                  <>
                    <Package className="h-3 w-3" />
                    <span>Оптом</span>
                  </>
                ) : hasRetailPrice ? (
                  <>
                    <ShoppingCart className="h-3 w-3" />
                    <span>Розница</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-3 w-3" />
                    <span>Купить</span>
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
    </>
  );
};
