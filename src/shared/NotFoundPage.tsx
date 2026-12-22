import { Fragment } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { getToken } from "../api/session";
import { useTranslation } from "../i18n/LanguageProvider";
import { RouteStroke, type StrokeLayout } from "../site/RouteStroke";
import { SiteFooter } from "../site/SiteFooter";
import { SiteHeader } from "../site/SiteHeader";
import styles from "./NotFoundPage.module.css";

// La ruta se corta antes de llegar al destino.
function brokenRoute(width: number, height: number): StrokeLayout {
  const small = width < 900;
  const y = height * (small ? 0.62 : 0.24);
  return {
    x: width * (small ? 0.84 : 0.88),
    y,
    scale: ((height * 1.1 - y) / 570) * (small ? 1.9 : 1.5),
    pin: small ? 1.7 : 3,
    width: small ? 26 : 46,
    cutAt: y + height * (small ? 0.15 : 0.34),
  };
}

/** Ruta comodín (routes.tsx): una dirección que no existe muestra esto, no
 * el «Algo salió mal» de RouteErrorBoundary, que es para fallas de la app. */
export function NotFoundPage() {
  const { t } = useTranslation();
  const n = t.shared.notFound;

  return (
    <div className={styles.page}>
      <Helmet>
        <title>{n.metaTitle}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <SiteHeader loggedIn={Boolean(getToken())} page="legal" />
      <main className={styles.main}>
        <RouteStroke layout={brokenRoute} />
        <div className={styles.content}>
          <h1>
            {n.titleLines.map((line, i) => (
              <Fragment key={line}>
                {i > 0 && <br />} {line}
              </Fragment>
            ))}
          </h1>
          <p>{n.body}</p>
          <div className={styles.actions}>
            <Link to="/" className={styles.primary}>
              {n.home}
            </Link>
            <Link to="/showroom" className={styles.secondary}>
              {n.showroom}
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
