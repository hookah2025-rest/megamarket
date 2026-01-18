import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Phone, Mail, Building2 } from "lucide-react";
import { useCompany } from "@/hooks/use-company";

const About = () => {
  const { data: company, isLoading, error } = useCompany();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 py-12">
          <div className="container mx-auto px-4">
            <Skeleton className="h-12 w-64 mb-8" />
            <div className="grid md:grid-cols-2 gap-8">
              <Skeleton className="h-96 w-full" />
              <Skeleton className="h-96 w-full" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 py-12">
          <div className="container mx-auto px-4">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-2xl font-semibold mb-4 text-foreground">О компании</h2>
                <p className="text-muted-foreground">
                  {error ? 'Ошибка загрузки данных компании. Возможно, нет доступа к таблице companies.' : 'Информация о компании не найдена.'}
                </p>
                {error && (
                  <pre className="mt-4 p-4 bg-muted rounded text-xs overflow-auto">
                    {JSON.stringify(error, null, 2)}
                  </pre>
                )}
              </CardContent>
            </Card>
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
          <h1 className="text-4xl font-bold mb-8 text-foreground">О компании</h1>
          
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Основная информация */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-2xl font-semibold mb-4 text-foreground">
                  {company?.name || "Наша компания"}
                </h2>
                <p className="text-muted-foreground mb-6">
                  Добро пожаловать в наш интернет-магазин! Мы предлагаем широкий ассортимент 
                  качественных товаров по доступным ценам. Наша миссия - сделать ваши покупки 
                  максимально удобными и приятными.
                </p>
                
                {company?.logo_url && (
                  <div className="mb-6">
                    <img 
                      src={company.logo_url} 
                      alt={company.name} 
                      className="max-w-[200px] h-auto"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Контактная информация */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-2xl font-semibold mb-4 text-foreground">Контакты</h2>
                
                <div className="space-y-4">
                  {company?.phone && (
                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium text-foreground">Телефон</p>
                        <a href={`tel:${company.phone}`} className="text-muted-foreground hover:text-primary transition-colors">
                          {company.phone}
                        </a>
                      </div>
                    </div>
                  )}

                  {company?.email && (
                    <div className="flex items-start gap-3">
                      <Mail className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium text-foreground">Email</p>
                        <a href={`mailto:${company.email}`} className="text-muted-foreground hover:text-primary transition-colors">
                          {company.email}
                        </a>
                      </div>
                    </div>
                  )}

                  {company?.actual_address && (
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium text-foreground">Адрес</p>
                        <p className="text-muted-foreground">{company.actual_address}</p>
                      </div>
                    </div>
                  )}

                  {company?.inn && (
                    <div className="flex items-start gap-3">
                      <Building2 className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium text-foreground">ИНН</p>
                        <p className="text-muted-foreground">{company.inn}</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Юридическая информация */}
          {(company?.legal_address || company?.bank_details) && (
            <Card>
              <CardContent className="p-6">
                <h2 className="text-2xl font-semibold mb-4 text-foreground">Юридическая информация</h2>
                
                <div className="space-y-4">
                  {company?.legal_address && (
                    <div>
                      <p className="font-medium text-foreground mb-1">Юридический адрес</p>
                      <p className="text-muted-foreground">{company.legal_address}</p>
                    </div>
                  )}

                  {company?.bank_details && (
                    <div>
                      <p className="font-medium text-foreground mb-1">Банковские реквизиты</p>
                      <p className="text-muted-foreground whitespace-pre-line">{company.bank_details}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Дополнительная информация */}
          <div className="mt-12 text-center">
            <h2 className="text-2xl font-semibold mb-4 text-foreground">Почему выбирают нас?</h2>
            <div className="grid md:grid-cols-3 gap-6 mt-8">
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-4xl mb-3">🎁</div>
                  <h3 className="font-semibold mb-2 text-foreground">Широкий ассортимент</h3>
                  <p className="text-sm text-muted-foreground">
                    Большой выбор товаров для любых потребностей
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-4xl mb-3">🚚</div>
                  <h3 className="font-semibold mb-2 text-foreground">Быстрая доставка</h3>
                  <p className="text-sm text-muted-foreground">
                    Доставим ваш заказ в кратчайшие сроки
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-4xl mb-3">💯</div>
                  <h3 className="font-semibold mb-2 text-foreground">Гарантия качества</h3>
                  <p className="text-sm text-muted-foreground">
                    Только проверенные и качественные товары
                  </p>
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

export default About;
