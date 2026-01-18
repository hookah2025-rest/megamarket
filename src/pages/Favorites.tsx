import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { useFavorites } from "@/lib/favorites";
import { Heart } from "lucide-react";

const Favorites = () => {
  const { items } = useFavorites();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-3 mb-8">
              <Heart className="h-8 w-8 text-red-500 fill-red-500" />
              <h1 className="text-4xl font-bold">Избранное</h1>
            </div>
            
            {items.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {items.map((product) => (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    name={product.name}
                    price={product.price}
                    image={product.image}
                    category={product.category}
                    wholesalePrice={product.wholesalePrice}
                    retailPrice={product.retailPrice}
                    stock={product.stock}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <Heart className="mx-auto h-24 w-24 text-muted-foreground mb-4" />
                <h2 className="text-2xl font-bold mb-2">Избранное пусто</h2>
                <p className="text-muted-foreground text-lg">
                  Добавьте товары в избранное, нажав на иконку сердечка на карточке товара
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default Favorites;
