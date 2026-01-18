import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { Link } from "react-router-dom";

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CartSidebar = ({ isOpen, onClose }: CartSidebarProps) => {
  const { items, removeItem, updateQuantity } = useCart();
  const total = items.reduce((sum, item) => sum + (item.price ?? 0) * item.quantity, 0);

  return (
    <>
      <div className={`cart-overlay ${isOpen ? 'active' : ''}`} onClick={onClose} />
      <div className={`cart-sidebar ${isOpen ? 'active' : ''}`}>
        <div className="cart-header">
          <h2>Корзина</h2>
          <button className="close-cart" onClick={onClose}>
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="cart-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon">
                <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground/30" />
              </div>
              <p className="cart-empty-text">Корзина пуста</p>
              <button className="btn-return" onClick={onClose}>
                ВЕРНУТЬСЯ В МАГАЗИН
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={`${item.id}-${item.priceType}`} className="flex gap-4 pb-4 border-b border-border">
                  <div className="w-20 h-20 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        Нет фото
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm mb-1 line-clamp-2">{item.name}</h3>
                    {item.priceType !== 'regular' && (
                      <p className="text-xs text-muted-foreground mb-1">
                        {item.priceType === 'wholesale' ? '🏢 Оптовая цена' : '🛍️ Розничная цена'}
                      </p>
                    )}
                    <p className="text-primary font-bold text-lg mb-2">
                      {((item.price ?? 0) * item.quantity).toLocaleString('ru-RU')} ₽
                    </p>
                    
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2 bg-muted rounded-lg px-2 py-1">
                        <button
                          onClick={() => updateQuantity(item.id, item.priceType, Math.max(1, item.quantity - 1))}
                          className="w-7 h-7 flex items-center justify-center rounded hover:bg-background transition-colors"
                        >
                          <Minus className="w-4 h-4 text-primary" />
                        </button>
                        <span className="font-semibold min-w-[24px] text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.priceType, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center rounded hover:bg-background transition-colors"
                        >
                          <Plus className="w-4 h-4 text-primary" />
                        </button>
                      </div>
                      
                      <button
                        onClick={() => removeItem(item.id, item.priceType)}
                        className="text-destructive hover:bg-destructive/10 p-2 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {items.length > 0 && (
          <div className="p-5 border-t border-border bg-muted">
            <div className="flex justify-between items-center mb-4">
              <span className="font-semibold">Итого:</span>
              <span className="text-2xl font-bold text-primary">
                {total.toLocaleString('ru-RU')} ₽
              </span>
            </div>
            <Link
              to="/checkout"
              className="btn-checkout"
              onClick={onClose}
            >
              ОФОРМИТЬ ЗАКАЗ
            </Link>
          </div>
        )}
      </div>
    </>
  );
};
