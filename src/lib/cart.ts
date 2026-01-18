import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  priceType: 'wholesale' | 'retail' | 'regular';
  warehouseId?: string;
  warehouseName?: string;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string, priceType: string) => void;
  updateQuantity: (id: string, priceType: string, quantity: number) => void;
  clearCart: () => void;
  total: number;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (item) => {
        const items = get().items;
        const existingItem = items.find((i) => i.id === item.id && i.priceType === item.priceType);
        
        if (existingItem) {
          set({
            items: items.map((i) =>
              i.id === item.id && i.priceType === item.priceType 
                ? { ...i, quantity: i.quantity + 1 } 
                : i
            ),
          });
        } else {
          set({ items: [...items, { ...item, quantity: 1 }] });
        }
      },
      
      removeItem: (id, priceType) => {
        set({ items: get().items.filter((i) => !(i.id === id && i.priceType === priceType)) });
      },
      
      updateQuantity: (id, priceType, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id, priceType);
          return;
        }
        
        set({
          items: get().items.map((i) =>
            i.id === id && i.priceType === priceType ? { ...i, quantity } : i
          ),
        });
      },
      
      clearCart: () => set({ items: [] }),
      
      get total() {
        return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);
