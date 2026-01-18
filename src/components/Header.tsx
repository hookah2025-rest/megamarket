import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Search, User, LogOut, Heart, Phone } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useFavorites } from "@/lib/favorites";
import { useState, useEffect } from "react";
import { CartSidebar } from "./CartSidebar";
import { SearchDialog } from "./SearchDialog";
import { MenuSidebar } from "./MenuSidebar";
import { ThemeToggle } from "./ThemeToggle";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { useCompany } from "@/hooks/use-company";
import { useIsMobile } from "@/hooks/use-mobile";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
export const Header = () => {
  const { items } = useCart();
  const { items: favoriteItems } = useFavorites();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const navigate = useNavigate();
  const { data: company } = useCompany();
  const isMobile = useIsMobile();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalFavorites = favoriteItems.length;
  useEffect(() => {
    supabase.auth.getSession().then(({
      data: {
        session
      }
    }) => {
      setUser(session?.user ?? null);
    });
    const {
      data: {
        subscription
      }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);
  const handleLogout = async () => {
    await supabase.auth.signOut();
    // Clear localStorage data
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    setUser(null);
    toast.success("Вы вышли из системы");
    navigate('/');
  };
  return (
    <>
      <header className="header">
        <div className="container">
          <div className="header-content flex items-center justify-between gap-2 md:gap-3">
            {/* Mobile: Menu → Logo → Icons */}
            {/* Desktop: Logo → Menu → Phone → Icons */}
            
            {/* Menu Button (first on mobile) */}
            <div className="flex items-center md:order-2">
              <MenuSidebar />
            </div>

            {/* Logo (second on mobile, first on desktop) */}
            <Link to="/" className="logo flex-shrink-0 flex items-center md:order-1">
              {company?.logo_url ? (
                <img 
                  src={company.logo_url} 
                  alt={company.name || "Логотип компании"} 
                  className="h-8 md:h-10 w-auto object-contain" 
                />
              ) : (
                <span className="font-bold text-base md:text-lg">{company?.name || "Магазин"}</span>
              )}
            </Link>

            {/* Phone (hidden on mobile) */}
            {!isMobile && company?.phone && (
              <a 
                href={`tel:${company.phone}`} 
                className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors text-primary font-medium whitespace-nowrap md:order-3"
              >
                <Phone className="w-4 h-4" />
                <span>{company.phone}</span>
              </a>
            )}

            {/* Actions (last on both mobile and desktop) */}
            <div className="header-actions flex items-center gap-1 md:gap-2 ml-auto md:order-4">
              <ThemeToggle />
              
              <button 
                className="icon-btn flex items-center justify-center" 
                onClick={() => setIsSearchOpen(true)}
                aria-label="Поиск"
              >
                <Search className="w-5 h-5" />
              </button>
              
              <button 
                className="icon-btn flex items-center justify-center" 
                onClick={() => navigate('/favorites')}
                aria-label="Избранное"
              >
                <Heart className={`w-5 h-5 ${totalFavorites > 0 ? 'fill-red-500 text-red-500' : ''}`} />
                {totalFavorites > 0 && <span className="cart-badge">{totalFavorites}</span>}
              </button>
              
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="icon-btn flex items-center justify-center" aria-label="Профиль">
                      <User className="w-5 h-5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => navigate('/account')}>
                      <User className="mr-2 h-4 w-4" />
                      Профиль
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Выйти
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <button 
                  className="icon-btn flex items-center justify-center" 
                  onClick={() => navigate('/auth')}
                  aria-label="Войти"
                >
                  <User className="w-5 h-5" />
                </button>
              )}
              
              <button 
                className="icon-btn flex items-center justify-center" 
                onClick={() => setIsCartOpen(true)}
                aria-label="Корзина"
              >
                <ShoppingCart className="w-5 h-5" />
                {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
              </button>
            </div>
          </div>
        </div>
      </header>
      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <SearchDialog isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
};