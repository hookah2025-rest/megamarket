import { Link } from "react-router-dom";
import { useCompany } from "@/hooks/use-company";

export const Footer = () => {
  const { data: company } = useCompany();
  return (
    <footer className="footer">
      <div className="container mx-auto px-4">
        <div className="footer-content">
          <div className="footer-column">
            <h3 className="footer-title">Контакты</h3>
            {company?.phone && (
              <a href={`tel:${company.phone}`} className="footer-phone">
                ☎ {company.phone}
              </a>
            )}
            {company?.email && (
              <a href={`mailto:${company.email}`} className="footer-link">
                ✉ {company.email}
              </a>
            )}
            {company?.actual_address && (
              <p className="footer-text">📍 {company.actual_address}</p>
            )}
          </div>
          
          <div className="footer-column">
            <h3 className="footer-title">Навигация</h3>
            <nav className="footer-nav">
              <Link to="/catalog">Каталог товаров</Link>
              <Link to="/about">О компании</Link>
              <Link to="/account">Личный кабинет</Link>
              <Link to="/cart">Корзина</Link>
            </nav>
          </div>
          
          <div className="footer-column">
            {company?.logo_url ? (
              <img 
                src={company.logo_url} 
                alt={company.name || "Логотип компании"} 
                className="h-12 w-auto object-contain mb-4"
              />
            ) : (
              <div className="footer-logo">{company?.name || "Магазин"}</div>
            )}
            <p className="footer-copy">© {new Date().getFullYear()} Все права защищены</p>
            {company?.inn && <p className="footer-text">ИНН: {company.inn}</p>}
            <p className="footer-dev">
              Разработано{" "}
              <a href="https://wmaster.pro" target="_blank" rel="noopener noreferrer">
                wmaster.pro
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
