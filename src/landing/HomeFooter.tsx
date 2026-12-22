import { Link } from "react-router-dom";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconCar } from "../map/panelIcons";
import { HomeLogo } from "./HomeHeader";
import { IconCarScreen, IconDocument, IconHelp, IconShield, IconSteps } from "./homeIcons";
import { CONTACT_EMAIL } from "./LandingFooter";
import { IconInstagram, IconMail } from "./landingIcons";
import styles from "./LandingPage.module.css";

/** El pie de la home. Las demás páginas públicas usan LandingFooter. */
export function HomeFooter({ inert }: { inert?: boolean }) {
  const { t } = useTranslation();
  const f = t.landing.footer;
  const { links } = t.landing.home;
  const site = t.shared.siteFooter;

  return (
    <footer className={styles.pagina} inert={inert}>
      <div className={styles.ancho}>
        <p className={styles.despedida}>{f.farewell}</p>
        <div className={styles.cierre}>
          <ul className={styles.contacto}>
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`}>
                <IconMail size={22} />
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
                <IconInstagram size={22} />
                @routeev.uy
              </a>
            </li>
          </ul>
          <nav aria-label={f.ariaLabel}>
            <ul>
              <li>
                <Link to="#como-funciona">
                  <IconSteps />
                  {links.howItWorks}
                </Link>
              </li>
              <li>
                <Link to="#en-el-auto">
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
                <Link to="#dudas">
                  <IconHelp />
                  {links.help}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <div className={styles.legal}>
          <HomeLogo />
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
      </div>
    </footer>
  );
}
