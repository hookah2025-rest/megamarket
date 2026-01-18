import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { wmasterAPI } from "@/lib/api";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { ProductCardSkeleton } from "@/components/ProductCardSkeleton";
import { CategoryCard } from "@/components/CategoryCard";
import { CategoryCardSkeleton } from "@/components/CategoryCardSkeleton";
import { useIsMobile } from "@/hooks/use-mobile";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
const Index = () => {
  console.log('[Index] Component rendering');
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  // Hide carousel on mobile and tablet (< 1024px)
  const shouldShowCarousel = typeof window !== 'undefined' && window.innerWidth >= 1024;
  const {
    data: productsData,
    isLoading: productsLoading,
    error: productsError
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
    isLoading: categoriesLoading,
    error: categoriesError
  } = useQuery({
    queryKey: ['categories'],
    queryFn: wmasterAPI.getProductGroups,
    staleTime: 10 * 60 * 1000,
    // Cache for 10 minutes
    retry: 1,
    refetchOnWindowFocus: false
  });

  // Log any errors
  if (productsError) {
    console.error('Products error:', productsError);
  }
  if (categoriesError) {
    console.error('Categories error:', categoriesError);
  }
  const products = (productsData as any)?.products || [];
  const categories = (categoriesData as any)?.categories || [];
  const isLoading = productsLoading || categoriesLoading;

  // Group products by category (using group_id)
  const groupedProducts: Record<string, {
    name: string;
    id: string;
    products: any[];
  }> = {};
  products.forEach((product: any) => {
    const groupId = product.group_id || 'no-category';
    const groupName = categories.find((c: any) => c.id === product.group_id)?.name || 'Без категории';
    if (!groupedProducts[groupId]) {
      groupedProducts[groupId] = {
        name: groupName,
        id: groupId,
        products: []
      };
    }
    groupedProducts[groupId].products.push(product);
  });
  return <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        {/* Categories Section - Hidden on mobile/tablet */}
        {shouldShowCarousel && <section className="py-5 bg-card border-b">
            <div className="container mx-auto px-4">
              {isLoading ? <div className="relative">
                  <Carousel opts={{
              align: "center",
              loop: true
            }} className="w-full max-w-4xl mx-auto">
                    <CarouselContent className="flex items-center justify-center">
                      {[...Array(6)].map((_, i) => <CarouselItem key={i} className="basis-auto">
                          <CategoryCardSkeleton />
                        </CarouselItem>)}
                    </CarouselContent>
                    <CarouselPrevious />
                    <CarouselNext />
                  </Carousel>
                </div> : <div className="relative">
                  <Carousel opts={{
              align: "center",
              loop: true
            }} className="w-full max-w-4xl mx-auto">
                    <CarouselContent className="flex items-center justify-center">
                      {categories.map((category: any) => <CarouselItem key={category.id} className="basis-auto">
                          <CategoryCard id={category.id} name={category.name} image={category.image_url} onClick={() => navigate(`/catalog?category=${category.id}`)} />
                        </CarouselItem>)}
                    </CarouselContent>
                    <CarouselPrevious />
                    <CarouselNext />
                  </Carousel>
                </div>}
            </div>
          </section>}

        {/* Products by Category */}
        <section className="py-10">
          <div className="container mx-auto px-4">
            {isLoading ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
              </div> : Object.keys(groupedProducts).map(groupId => {
            const group = groupedProducts[groupId];
            return <div key={groupId} id={`category-${group.name}`} className="mb-12 scroll-mt-24">
                    <div className="flex justify-between items-center mb-5">
                      <h2 className="font-bold text-xl">{group.name}</h2>
                      <Link to={`/catalog?category=${groupId}`} className="text-primary font-semibold hover:underline flex items-center gap-1">
                        Смотреть всё →
                      </Link>
                    </div>
                    
                    <div className="relative px-8 sm:px-10 md:px-12">
                      <Carousel opts={{
                  align: "start",
                  loop: group.products.length > 4
                }} className="w-full">
                        <CarouselContent className="-ml-2 md:-ml-4">
                          {group.products.map((product: any) => {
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
                              <CarouselItem
                                key={product.id}
                                className="pl-2 md:pl-4 basis-full sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
                              >
                                <ProductCard
                                  id={product.id}
                                  name={product.name}
                                  price={product.price}
                                  image={product.image_url}
                                  category={group.name}
                                  wholesalePrice={product.wholesale_price}
                                  retailPrice={product.retail_price}
                                  stock={stock}
                                  warehouseId={warehouseId}
                                  warehouseName={warehouseName}
                                  warehouseStock={product.warehouse_stock}
                                />
                              </CarouselItem>
                            );
                          })}
                        </CarouselContent>
                        <CarouselPrevious className="-left-8 sm:-left-10 md:-left-12" />
                        <CarouselNext className="-right-8 sm:-right-10 md:-right-12" />
                      </Carousel>
                    </div>
                  </div>;
          })}

            {!isLoading && products.length === 0 && <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">Товары не найдены</p>
              </div>}
          </div>
        </section>
      </main>
      
      <Footer />
    </div>;
};
export default Index;