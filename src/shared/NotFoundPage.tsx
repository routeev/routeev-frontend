import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { useTranslation } from "../i18n/LanguageProvider";
import errorStyles from "./RouteErrorBoundary.module.css";
import styles from "./NotFoundPage.module.css";

/** Ruta comodín (routes.tsx): una dirección que no existe muestra esto, no
 * el «Algo salió mal» de RouteErrorBoundary, que es para fallas de la app. */
export function NotFoundPage() {
  const { t } = useTranslation();
  const n = t.shared.notFound;

  return (
    <main className={errorStyles.wrap}>
      <Helmet>
        <title>{n.metaTitle}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <p className={errorStyles.eyebrow}>{n.eyebrow}</p>
      <h1>{n.title}</h1>
      <p className={errorStyles.body}>{n.body}</p>
      <div className={styles.actions}>
        <Link to="/" className={styles.primary}>
          {n.home}
        </Link>
        <Link to="/showroom" className={styles.secondary}>
          {n.showroom}
        </Link>
      </div>
    </main>
  );
}
