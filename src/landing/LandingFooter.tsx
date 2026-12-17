import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconInstagram } from "./landingIcons";
import styles from "./LandingFooter.module.css";

export const CONTACT_EMAIL = "contacto@routeev.uy";

interface LandingFooterProps {
  /** Cada página linkea a las otras, no a sí misma. */
  page?: "landing" | "showroom" | "legal";
  /** Una línea chica debajo (de dónde salen los datos, las fotos). */
  note?: string;
}

/** Pie de las páginas públicas (landing, showroom, legales). Lee --content-w de la página. */
export function LandingFooter({ page = "landing", note }: LandingFooterProps) {
  const { t } = useTranslation();
  const f = t.shared.siteFooter;
  // En /privacidad y /terminos (las dos son page="legal") cada una saca su
  // propio link y deja el de la otra.
  const { pathname } = useLocation();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.row}>
          <div className={styles.brand}>
            <Link to="/" className={styles.logo} aria-label="RouteEV">
              <img src="/apple-touch-icon.png" alt="" width={24} height={24} />
              <span>
                Route<span className={styles.accent}>EV</span>
              </span>
            </Link>
            <span className={styles.copy}>© {new Date().getFullYear()}</span>
          </div>
          <nav aria-label={t.landing.footer.ariaLabel} className={styles.nav}>
            {page !== "landing" && <Link to="/">{t.landing.nav.home}</Link>}
            {page !== "showroom" && <Link to="/showroom">{f.showroom}</Link>}
            {pathname !== "/privacidad" && <Link to="/privacidad">{f.privacy}</Link>}
            {pathname !== "/terminos" && <Link to="/terminos">{f.terms}</Link>}
            <a href={`mailto:${CONTACT_EMAIL}`}>{f.contact}</a>
          </nav>
          {/* Fuera del nav: en el celular va a la derecha del logo y no queda
              solo en una línea debajo de los links. */}
          <a
            href="https://www.instagram.com/routeev.uy/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={f.instagram}
            className={styles.social}
          >
            <IconInstagram />
          </a>
        </div>
        {note && <p className={styles.note}>{note}</p>}
      </div>
    </footer>
  );
}
