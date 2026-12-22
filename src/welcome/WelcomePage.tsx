import { Fragment, useRef, useState, type MouseEvent } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { useTranslation } from "../i18n/LanguageProvider";
import landing from "../landing/LandingPage.module.css";
import { Android, Iphone } from "../landing/Phones";
import { RouteStroke, type StrokeLayout } from "../site/RouteStroke";
import { SiteLogo } from "../site/SiteHeader";
import { useModal } from "../shared/useModal";
import { APP_STORE_URL, BADGES, GOOGLE_PLAY_URL, STORE_QR_SRC, detectMobileOs } from "./stores";
import styles from "./WelcomePage.module.css";

const LEAVE_MS = 200;

interface WelcomePageProps {
  /**
   * Con esto la bienvenida no es una página sino una capa encima de la home
   * (LandingPage), y la home ya está atrás: el logo, "Seguir en la web" y
   * Escape la cierran y después llaman a esto.
   */
  onContinue?: () => void;
}

/**
 * Pantalla intermedia antes de entrar a la web: invita a bajar la app y deja
 * seguir en la web. Una sola vista, sin scroll. A /bienvenida lleva el código
 * QR (STORE_QR_SRC), así que esa dirección tiene que seguir existiendo.
 */
export function WelcomePage({ onContinue }: WelcomePageProps) {
  return onContinue ? <WelcomeOverlay onContinue={onContinue} /> : <Welcome />;
}

function WelcomeOverlay({ onContinue }: { onContinue: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);

  // Se va con un fundido y recién ahí se desmonta: la home aparece de a poco.
  function close() {
    if (leaving) return;
    setLeaving(true);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(onContinue, reduce ? 0 : LEAVE_MS);
  }

  // El foco arranca en la capa entera (no en un botón, que se vería marcado
  // apenas carga la página) y la home de atrás no scrollea.
  useModal(dialogRef, close, dialogRef);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bienvenida-titulo"
      tabIndex={-1}
      className={[styles.overlay, leaving ? styles.leaving : ""].join(" ")}
    >
      <Welcome onContinue={close} />
    </div>
  );
}

// Pasa por detrás de los teléfonos y llega arriba a la derecha.
function routeBehindPhones(width: number, height: number): StrokeLayout {
  if (window.innerWidth >= 900) {
    return { x: width * 0.88, y: height * 0.19, scale: height / 300, pin: 2.8, width: 44 };
  }
  // La misma cuenta que --k en .phones: si al costado no entra el pin, asoma
  // por arriba del segundo teléfono.
  const k = Math.min(0.62, (height - 32) / 830, (width - 62) / 780);
  const beside = (width - 780 * k - 14) / 2 > 40;
  return {
    x: width * (beside ? 0.9 : 0.78),
    y: beside ? height * 0.3 : (height - 830 * k) / 2 - 6,
    scale: height / 210,
    pin: beside ? 1.5 : 1.1,
    width: 22,
  };
}

/** «EV» en verde, como en el logo. */
function withBrand(line: string) {
  const [before, after] = line.split("RouteEV");
  if (after === undefined) return line;
  return (
    <>
      {before}Route<span className={styles.accent}>EV</span>
      {after}
    </>
  );
}

function Welcome({ onContinue }: WelcomePageProps) {
  const { t, lang } = useTranslation();
  const w = t.welcome;
  const badges = BADGES[lang];

  // Los dos badges siempre. En Android, Google Play va primero.
  const stores = [
    { url: APP_STORE_URL, badge: badges.appStore, alt: w.stores.appStoreAlt },
    { url: GOOGLE_PLAY_URL, badge: badges.googlePlay, alt: w.stores.googlePlayAlt },
  ];
  if (detectMobileOs(navigator.userAgent) === "android") stores.reverse();

  // En la capa, ir a la web es cerrarla.
  const toWeb = onContinue
    ? (e: MouseEvent) => {
        e.preventDefault();
        onContinue();
      }
    : undefined;

  return (
    <div className={styles.page}>
      {/* En la capa no: el título y el noindex serían los de la home. */}
      {!onContinue && (
        <Helmet>
          <title>{w.meta.title}</title>
          <meta name="description" content={w.meta.description} />
          {/* A propósito: es una pantalla de paso. En los resultados de
              búsqueda tiene que aparecer la home. */}
          <meta name="robots" content="noindex" />
        </Helmet>
      )}

      <div className={styles.side}>
        <header className={styles.header}>
          <SiteLogo hat onClick={toWeb} />
        </header>
        <main className={styles.content}>
          <h1 id="bienvenida-titulo" className={styles.title}>
            {w.titleLines.map((line, i) => (
              <Fragment key={line}>
                {i > 0 && <br />} {withBrand(line)}
              </Fragment>
            ))}
          </h1>
          <p className={styles.subtitle}>{w.subtitle}</p>

          <div className={styles.download}>
            <div className={styles.qr}>
              <img src={STORE_QR_SRC} alt={w.stores.qrAlt} width={29} height={29} />
            </div>
            <div className={styles.storesBlock}>
              <p>{w.stores.scanToDownload}</p>
              <div className={styles.stores}>
                {stores.map(({ url, badge, alt }) => (
                  <a key={url} href={url}>
                    <img {...badge} alt={alt} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <Link to="/" className={styles.continue} onClick={toWeb}>
            {w.continueOnWeb}
          </Link>
        </main>
      </div>

      <div className={styles.stage} aria-hidden="true">
        <RouteStroke layout={routeBehindPhones} />
        <div className={[landing.piezas, styles.phones].join(" ")}>
          <div className={styles.phone}>
            <Iphone />
          </div>
          <div className={[styles.phone, styles.mobileOnly].join(" ")}>
            <Android />
          </div>
        </div>
      </div>
    </div>
  );
}
