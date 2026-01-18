import { Menu } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { wmasterAPI } from "@/lib/api";
import { useCompany } from "@/hooks/use-company";
import { useIsMobile } from "@/hooks/use-mobile";
import { Link, useNavigate } from "react-router-dom";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useState } from "react";

export const MenuSidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useIsMobile();
  const { data: company } = useCompany();
  const navigate = useNavigate();
  
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: wmasterAPI.getProductGroups,
    staleTime: 10 * 60 * 1000,
  });

  const categories = (categoriesData as any)?.categories || [];

  const goToCategory = (categoryId: string) => {
    navigate(`/catalog?category=${categoryId}`);
    setIsOpen(false);
  };

  const menuContent = (
    <div className="flex flex-col gap-2 mt-4">
      <Link
        to="/catalog"
        className="px-4 py-3 text-lg font-medium hover:bg-accent rounded-lg transition-colors"
        onClick={() => setIsOpen(false)}
      >
        КАТАЛОГ
      </Link>
      
      <Link
        to="/about"
        className="px-4 py-3 text-lg font-medium hover:bg-accent rounded-lg transition-colors"
        onClick={() => setIsOpen(false)}
      >
        О КОМПАНИИ
      </Link>

      {categories.length > 0 && (
        <div className="mt-4">
          <div className="px-4 py-2 text-sm font-semibold text-muted-foreground uppercase">
            Категории
          </div>
          {categories.map((category: any) => (
            <button
              key={category.id}
              onClick={() => goToCategory(category.id)}
              className="w-full text-left px-4 py-3 text-base hover:bg-accent rounded-lg transition-colors"
            >
              {category.name}
            </button>
          ))}
        </div>
      )}

      {company && (
        <div className="mt-auto pt-6 border-t">
          <div className="px-4 py-2 text-sm font-semibold text-muted-foreground uppercase">
            Контакты
          </div>
          {company.phone && (
            <a
              href={`tel:${company.phone}`}
              className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent rounded-lg transition-colors"
              onClick={() => setIsOpen(false)}
            >
              ☎ {company.phone}
            </a>
          )}
          {company.email && (
            <a
              href={`mailto:${company.email}`}
              className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent rounded-lg transition-colors"
              onClick={() => setIsOpen(false)}
            >
              ✉ {company.email}
            </a>
          )}
          {company.actual_address && (
            <div className="px-4 py-2 text-sm text-muted-foreground">
              📍 {company.actual_address}
            </div>
          )}
        </div>
      )}
    </div>
  );

  // Use Drawer for mobile/tablet (< 1024px), Sheet for desktop
  const isDrawer = typeof window !== 'undefined' && window.innerWidth < 1024;

  if (isDrawer) {
    return (
      <>
        <button
          onClick={() => setIsOpen(true)}
          className="icon-btn flex items-center justify-center"
          aria-label="Открыть меню"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Drawer open={isOpen} onOpenChange={setIsOpen}>
          <DrawerContent className="h-[100vh] rounded-none">
            <DrawerHeader className="border-b">
              <DrawerTitle className="text-xl font-bold">Меню</DrawerTitle>
            </DrawerHeader>
            <div className="overflow-y-auto px-4 pb-8">
              {menuContent}
            </div>
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="icon-btn flex items-center justify-center"
        aria-label="Открыть меню"
      >
        <Menu className="w-5 h-5" />
      </button>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="left" className="w-[300px] sm:w-[400px]">
          <SheetHeader className="border-b pb-4">
            <SheetTitle className="text-xl font-bold">Меню</SheetTitle>
          </SheetHeader>
          <div className="overflow-y-auto px-2 pb-8">
            {menuContent}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};
