import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { z } from "zod";
import { authStorage } from "@/lib/auth";

const authSchema = z.object({
  email: z.string().trim().email({ message: "Некорректный email адрес" }).max(255),
  password: z.string().min(6, { message: "Пароль должен содержать минимум 6 символов" }).max(100),
  firstName: z.string().trim().min(2, { message: "Имя должно содержать минимум 2 символа" }).max(100).optional(),
  lastName: z.string().trim().min(2, { message: "Фамилия должна содержать минимум 2 символа" }).max(100).optional(),
  phone: z.string().trim().min(10, { message: "Введите корректный номер телефона" }).max(20).optional(),
});

const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Проверяем Supabase сессию при загрузке
    const checkSession = async () => {
      const session = await authStorage.getSession();
      if (session) {
        const from = (location.state as any)?.from?.pathname || '/account';
        navigate(from);
      }
    };
    checkSession();
  }, [navigate, location]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const validationData = {
        email: email.trim(),
        password,
        firstName: isSignUp ? firstName.trim() : undefined,
        lastName: isSignUp ? lastName.trim() : undefined,
        phone: isSignUp && phone ? phone.trim() : undefined,
      };
      
      const result = authSchema.safeParse(validationData);
      if (!result.success) {
        const firstError = result.error.errors[0];
        toast.error(firstError.message);
        setLoading(false);
        return;
      }

      if (isSignUp) {
        // Регистрация - создает аккаунт + автоматически логинит
        const response = await authStorage.register(
          result.data.email,
          result.data.password,
          result.data.firstName || "",
          result.data.lastName || "",
          result.data.phone || undefined
        );

        if (!response.success) {
          // Если email уже существует, предлагаем войти
          if ((response as any).alreadyExists) {
            toast.error(
              "Этот email уже зарегистрирован. Попробуйте войти или используйте другой email.", 
              {
                action: {
                  label: "Войти",
                  onClick: () => setIsSignUp(false)
                },
                duration: 6000
              }
            );
          } else {
            toast.error(response.error || "Ошибка регистрации");
          }
          setLoading(false);
          return;
        }

        toast.success("Регистрация успешна! Добро пожаловать!");
        const from = (location.state as any)?.from?.pathname || '/account';
        navigate(from);
      } else {
        // Вход - стандартная Supabase авторизация
        const response = await authStorage.login(
          result.data.email,
          result.data.password
        );
        
        if (!response.success) {
          toast.error(
            response.error?.includes("Invalid login") 
              ? "Неверный email или пароль. Проверьте данные и попробуйте снова."
              : response.error || "Ошибка входа"
          );
          setLoading(false);
          return;
        }

        toast.success("Вход выполнен успешно");
        const from = (location.state as any)?.from?.pathname || '/account';
        navigate(from);
      }
    } catch (error: any) {
      toast.error(error.message || "Произошла ошибка");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 flex items-center justify-center py-12">
        <div className="container mx-auto px-4 max-w-md">
          <Card>
            <CardHeader>
              <CardTitle>{isSignUp ? "Регистрация" : "Вход"}</CardTitle>
              <CardDescription>
                {isSignUp 
                  ? "Создайте аккаунт для оформления заказов" 
                  : "Войдите в свой аккаунт"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAuth} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Пароль</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={isSignUp ? 6 : undefined}
                  />
                </div>

                {isSignUp && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="firstName">Имя</Label>
                      <Input
                        id="firstName"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lastName">Фамилия</Label>
                      <Input
                        id="lastName"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Телефон</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+7 (999) 123-45-67"
                      />
                    </div>
                  </>
                )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Загрузка..." : isSignUp ? "Зарегистрироваться" : "Войти"}
                </Button>

                <Button
                  type="button"
                  variant="link"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="w-full"
                >
                  {isSignUp ? "Уже есть аккаунт? Войти" : "Нет аккаунта? Зарегистрироваться"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Auth;
