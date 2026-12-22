import { Link } from "react-router-dom";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconCarScreen, IconDocument, IconHelp, IconShield, IconSteps } from "../landing/homeIcons";
import { IconInstagram, IconMail } from "../landing/landingIcons";
import { IconCar } from "../map/panelIcons";
import { useSeason } from "../season/season";
import { SiteLogo } from "./SiteHeader";
import styles from "./SiteFooter.module.css";

export const CONTACT_EMAIL = "contacto@routeev.uy";

interface SiteFooterProps {
  /** La home se despide a lo grande; en las demás el pie arranca en el contacto. */
  home?: boolean;
  /** Una línea chica debajo (de dónde salen los datos, las fotos). */
  note?: string;
}

/** El pie de las páginas públicas. Lee --content-w de la página. */
export function SiteFooter({ home = false, note }: SiteFooterProps) {
  const { t } = useTranslation();
  const f = t.landing.footer;
  const navidad = useSeason() !== null;
  const { links } = t.landing.home;
  const site = t.shared.siteFooter;
  const section = (hash: string) => (home ? hash : `/${hash}`);

  return (
    <footer className={home ? `${styles.footer} ${styles.home}` : styles.footer}>
      <div className={styles.inner}>
        {home && (
          <p className={navidad ? `${styles.farewell} ${styles.long}` : styles.farewell}>
            {navidad ? f.farewellNavidad : f.farewell}
          </p>
        )}
        <div className={styles.main}>
          <ul className={styles.contact}>
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`}>
                <IconMail size={28} />
                {CONTACT_EMAIL}
              </a>
            </li>
            <li>
              <a
                href="https://www.instagram.com/routeev.uy/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${site.instagram}: @routeev.uy`}
              >
                <IconInstagram size={28} />
                @routeev.uy
              </a>
            </li>
          </ul>
          <nav aria-label={f.ariaLabel} className={styles.nav}>
            <ul>
              <li>
                <Link to={section("#como-funciona")}>
                  <IconSteps />
                  {links.howItWorks}
                </Link>
              </li>
              <li>
                <Link to={section("#en-el-auto")}>
                  <IconCarScreen />
                  {links.inCar}
                </Link>
              </li>
              <li>
                <Link to="/showroom">
                  <IconCar />
                  {links.cars}
                </Link>
              </li>
              <li>
                <Link to={section("#dudas")}>
                  <IconHelp />
                  {links.help}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <div className={styles.legal}>
          <SiteLogo />
          <span className={styles.copy}>© {new Date().getFullYear()} RouteEV</span>
          <Link to="/privacidad">
            <IconShield />
            {site.privacy}
          </Link>
          <Link to="/terminos">
            <IconDocument />
            {site.terms}
          </Link>
        </div>
        {note && <p className={styles.note}>{note}</p>}
      </div>
    </footer>
  );
}
