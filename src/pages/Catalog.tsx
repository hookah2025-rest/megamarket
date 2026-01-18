import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { wmasterAPI } from "@/lib/api";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { ProductCardSkeleton } from "@/components/ProductCardSkeleton";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, Filter } from "lucide-react";
const Catalog = () => {
  const [searchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string[]>>({});
  const [sortBy, setSortBy] = useState<string>("default");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [priceType, setPriceType] = useState<string>("all"); // all, wholesale, retail
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>("all");

  const {
    data: productsData,
    isLoading: productsLoading
  } = useQuery({
    queryKey: ['products'],
    queryFn: wmasterAPI.getProducts,
    staleTime: 5 * 60 * 1000,
    // Cache for 5 minutes
    retry: 1,
    refetchOnWindowFocus: false
  });
  const {
    data: categoriesData,
    isLoading: categoriesLoading
  } = useQuery({
    queryKey: ['categories'],
    queryFn: wmasterAPI.getProductGroups,
    staleTime: 10 * 60 * 1000,
    // Cache for 10 minutes
    retry: 1,
    refetchOnWindowFocus: false
  });
  const {
    data: warehousesData,
    isLoading: warehousesLoading
  } = useQuery({
    queryKey: ['warehouses'],
    queryFn: wmasterAPI.getWarehouses,
    staleTime: 10 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false
  });
  const products = (productsData as any)?.products || [];
  const categories = (categoriesData as any)?.categories || [];
  const warehouses = (warehousesData as any) || [];
  const isLoading = productsLoading || categoriesLoading || warehousesLoading;

  // Применяем фильтр категории из URL при загрузке
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [searchParams]);

  // Собираем все уникальные атрибуты из продуктов
  const allAttributes = useMemo(() => {
    const attrs: Record<string, Set<string>> = {};
    products.forEach((product: any) => {
      if (product.product_attribute_values && Array.isArray(product.product_attribute_values)) {
        product.product_attribute_values.forEach((attr: any) => {
          const attrName = attr.attribute_name || attr.name;
          const attrValue = attr.value;
          if (attrName && attrValue) {
            if (!attrs[attrName]) {
              attrs[attrName] = new Set();
            }
            attrs[attrName].add(attrValue);
          }
        });
      }
    });
    return Object.entries(attrs).filter(([name]) => name && name !== 'undefined').map(([name, values]) => ({
      name,
      values: Array.from(values).filter(v => v && v !== 'undefined')
    })).filter(attr => attr.values.length > 0);
  }, [products]);

  // Максимальная цена для слайдера
  const maxPrice = useMemo(() => {
    if (products.length === 0) return 100000;
    return Math.max(...products.map((p: any) => p.price || 0));
  }, [products]);
  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Фильтр по категории
    if (selectedCategory !== "all") {
      filtered = filtered.filter((p: any) => p.group_id === selectedCategory);
    }

    // Фильтр по складу
    if (selectedWarehouse !== "all") {
      filtered = filtered.filter((p: any) => {
        if (Array.isArray(p.warehouse_stock)) {
          return p.warehouse_stock.some((w: any) => 
            w.warehouse_id === selectedWarehouse && (w.quantity || 0) > 0
          );
        }
        return p.warehouse_id === selectedWarehouse;
      });
    }

    // Фильтр по поиску
    if (searchQuery) {
      filtered = filtered.filter((p: any) => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    // Фильтр по цене
    filtered = filtered.filter((p: any) => {
      const price = p.price || 0;
      return price >= priceRange[0] && price <= priceRange[1];
    });

    // Фильтр по наличию
    if (inStockOnly) {
      filtered = filtered.filter((p: any) => p.stock && p.stock > 0);
    }

    // Фильтр по типу цены (оптом/в розницу)
    if (priceType !== "all") {
      filtered = filtered.filter((p: any) => {
        if (priceType === "wholesale") {
          return p.wholesale_price && p.wholesale_price > 0;
        } else if (priceType === "retail") {
          return p.retail_price && p.retail_price > 0;
        }
        return true;
      });
    }

    // Фильтр по атрибутам
    Object.entries(selectedAttributes).forEach(([attrName, values]) => {
      if (values.length > 0) {
        filtered = filtered.filter((p: any) => {
          if (!p.product_attribute_values) return false;
          return p.product_attribute_values.some((attr: any) => attr.attribute_name === attrName && values.includes(attr.value));
        });
      }
    });
    return filtered;
  }, [products, selectedCategory, selectedWarehouse, searchQuery, priceRange, inStockOnly, selectedAttributes, priceType]);
  const sortedProducts = useMemo(() => {
    const sorted = [...filteredProducts];
    switch (sortBy) {
      case "price-asc":
        return sorted.sort((a, b) => (a.price || 0) - (b.price || 0));
      case "price-desc":
        return sorted.sort((a, b) => (b.price || 0) - (a.price || 0));
      case "name-asc":
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case "name-desc":
        return sorted.sort((a, b) => b.name.localeCompare(a.name));
      case "newest":
        return sorted.sort((a, b) => {
          const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
          const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
          return dateB - dateA;
        });
      default:
        return sorted;
    }
  }, [filteredProducts, sortBy]);
  const toggleAttribute = (attrName: string, value: string) => {
    setSelectedAttributes(prev => {
      const current = prev[attrName] || [];
      const updated = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
      return {
        ...prev,
        [attrName]: updated
      };
    });
  };
  const FilterContent = () => <>
      {/* Поиск */}
      <div className="mb-6">
        <Label className="mb-2 block">Поиск</Label>
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Название товара" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9" />
        </div>
      </div>

      {/* Категории */}
      <div className="mb-6">
        <Label className="mb-2 block">Категория</Label>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger>
            <SelectValue placeholder="Выберите категорию" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все товары</SelectItem>
            {categories.map((category: any) => <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Склады */}
      <div className="mb-6">
        <Label className="mb-2 block">Склад</Label>
        <Select value={selectedWarehouse} onValueChange={setSelectedWarehouse}>
          <SelectTrigger>
            <SelectValue placeholder="Выберите склад" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все склады</SelectItem>
            {warehouses.map((warehouse: any) => <SelectItem key={warehouse.id} value={warehouse.id}>
                {warehouse.name}
              </SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Цена */}
      <div className="mb-6">
        <Label className="mb-2 block">
          Цена: {priceRange[0]} - {priceRange[1]} ₽
        </Label>
        <Slider min={0} max={maxPrice} step={100} value={priceRange} onValueChange={value => setPriceRange(value as [number, number])} className="mt-2" />
      </div>

      {/* Наличие */}
      <div className="mb-6">
        <div className="flex items-center space-x-2">
          <Checkbox id="inStock" checked={inStockOnly} onCheckedChange={checked => setInStockOnly(checked === true)} />
          <Label htmlFor="inStock" className="cursor-pointer">
            Только в наличии
          </Label>
        </div>
      </div>

      {/* Тип цены */}
      <div className="mb-6">
        <Label className="mb-2 block">Тип цены</Label>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox id="priceAll" checked={priceType === "all"} onCheckedChange={() => setPriceType("all")} />
            <Label htmlFor="priceAll" className="cursor-pointer">
              Все
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="priceWholesale" checked={priceType === "wholesale"} onCheckedChange={() => setPriceType("wholesale")} />
            <Label htmlFor="priceWholesale" className="cursor-pointer">
              Оптом
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="priceRetail" checked={priceType === "retail"} onCheckedChange={() => setPriceType("retail")} />
            <Label htmlFor="priceRetail" className="cursor-pointer">
              В розницу
            </Label>
          </div>
        </div>
      </div>

      {/* Атрибуты */}
      {allAttributes.map(attr => <div key={attr.name} className="mb-6">
          <Label className="mb-2 block">{attr.name}</Label>
          <div className="space-y-2">
            {attr.values.map(value => <div key={value} className="flex items-center space-x-2">
                <Checkbox id={`${attr.name}-${value}`} checked={selectedAttributes[attr.name]?.includes(value) || false} onCheckedChange={() => toggleAttribute(attr.name, value)} />
                <Label htmlFor={`${attr.name}-${value}`} className="cursor-pointer text-sm">
                  {value}
                </Label>
              </div>)}
          </div>
        </div>)}
    </>;
  return <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h1 className="font-bold text-xl">Каталог товаров</h1>
              
              {/* Кнопка фильтров для мобильных */}
              <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden">
                    <Filter className="mr-2 h-4 w-4" />
                    Фильтры
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                      <SlidersHorizontal className="w-5 h-5" />
                      Фильтры
                    </SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterContent />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
            
            <div className="flex gap-6">
              {/* Боковая панель с фильтрами (только на десктопе) */}
              <aside className="hidden lg:block w-64 space-y-6 shrink-0">
                <div className="bg-card p-4 rounded-lg border border-border">
                  <div className="flex items-center gap-2 mb-4">
                    <SlidersHorizontal className="w-5 h-5" />
                    <h2 className="font-semibold text-lg">Фильтры</h2>
                  </div>
                  <FilterContent />
                </div>
              </aside>

              {/* Товары */}
              <div className="flex-1">
                <div className="mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="text-muted-foreground">
                    Найдено товаров: {filteredProducts.length}
                  </div>
                  {/* Сортировка только на десктопе */}
                  <div className="hidden lg:flex items-center gap-2">
                    <Label className="text-sm">Сортировка:</Label>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="w-[200px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="default">По умолчанию</SelectItem>
                        <SelectItem value="price-asc">Цена: по возрастанию</SelectItem>
                        <SelectItem value="price-desc">Цена: по убыванию</SelectItem>
                        <SelectItem value="name-asc">Название: А-Я</SelectItem>
                        <SelectItem value="name-desc">Название: Я-А</SelectItem>
                        <SelectItem value="newest">Сначала новые</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                {isLoading ? <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => <ProductCardSkeleton key={i} />)}
                  </div> : sortedProducts.length > 0 ? <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                     {sortedProducts.map((product: any) => {
                      const categoryName = categories.find((c: any) => c.id === product.group_id)?.name;
                      // Считаем общий остаток по всем складам, если есть данные
                      const totalWarehouseStock = Array.isArray(product.warehouse_stock)
                        ? product.warehouse_stock.reduce((sum: number, w: any) => sum + (w.quantity || 0), 0)
                        : undefined;
                      // Используем первый склад из warehouse_stock если есть
                      const primaryWarehouse = product.warehouse_stock?.[0];
                      const warehouseId = primaryWarehouse?.warehouse_id || product.warehouse_id;
                      const warehouseName = primaryWarehouse?.warehouse_name || product.warehouse_name;
                      const stock = (totalWarehouseStock !== undefined && totalWarehouseStock > 0)
                        ? totalWarehouseStock
                        : (product.available_stock ?? primaryWarehouse?.quantity ?? product.stock);
                      
                      return (
                        <ProductCard
                          key={product.id}
                          id={product.id}
                          name={product.name}
                          price={product.price}
                          image={product.image_url}
                          category={categoryName}
                          wholesalePrice={product.wholesale_price}
                          retailPrice={product.retail_price}
                          stock={stock}
                          warehouseId={warehouseId}
                          warehouseName={warehouseName}
                          warehouseStock={product.warehouse_stock}
                        />
                      );
                    })}
                  </div> : <div className="text-center py-12">
                    <p className="text-muted-foreground text-lg">
                      Товары не найдены
                    </p>
                  </div>}
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>;
};
export default Catalog;