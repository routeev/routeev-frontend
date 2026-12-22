import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";
import { getToken } from "../api/session";
import { useTranslation } from "../i18n/LanguageProvider";
import { WelcomePage } from "../lazyPages";
import { markWelcomeSeen, shouldShowWelcome } from "../welcome/welcomeGate";
import { Chargers } from "./Chargers";
import { GetApp } from "./GetApp";
import { HomeFaq } from "./HomeFaq";
import { HomeFooter } from "./HomeFooter";
import { HomeHeader } from "./HomeHeader";
import { InCar } from "./InCar";
import { CONTACT_EMAIL } from "./LandingFooter";
import { Networks } from "./Networks";
import { TripStory } from "./TripStory";
import styles from "./LandingPage.module.css";

/**
 * La home: un viaje de Montevideo a Rivera contado de punta a punta. Arranca
 * en el título, sigue en la app (TripStory) y termina en la descarga, con la
 * misma línea verde. En el medio, qué más trae RouteEV. La entrada principal
 * es el showroom, que calcula sin cuenta. Siempre oscura.
 *
 * Quien entra al sitio por acá por primera vez ve antes la bienvenida, encima
 * y a pantalla completa, y la tiene que cerrar para usar la home.
 */
export function LandingPage() {
  const loggedIn = Boolean(getToken());
  const { t, lang } = useTranslation();
  const l = t.landing;
  const { hash, key } = useLocation();
  // "default" es la primera página de la visita: llegando desde otra del
  // sitio (Inicio en el showroom) ya entró, y no sale.
  const [welcome, setWelcome] = useState(() => shouldShowWelcome(loggedIn, key === "default"));
  const [menuOpen, setMenuOpen] = useState(false);

  // Entrando desde otra página a una sección (/#app desde el menú del
  // showroom), ScrollRestoration busca el ancla mientras esta página todavía
  // se está bajando (es un chunk aparte), no la encuentra y deja el scroll
  // arriba. Dentro de la landing los links a secciones los resuelve él solo.
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    // Solo al montar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={styles.page} inert={welcome}>
      <Helmet>
        <title>{l.meta.title}</title>
        <meta name="description" content={l.meta.description} />
        <link rel="canonical" href="https://routeev.uy/" />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content={lang === "es" ? "es_UY" : "en_US"} />
        <meta property="og:site_name" content="RouteEV" />
        <meta property="og:url" content="https://routeev.uy/" />
        <meta property="og:title" content={l.meta.ogTitle} />
        <meta property="og:description" content={l.meta.ogDescription} />
        <meta property="og:image" content="https://routeev.uy/img/og-cover.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "RouteEV",
            url: "https://routeev.uy/",
            description: l.meta.jsonLdDescription,
            applicationCategory: "TravelApplication",
            operatingSystem: "Any (web)",
            offers: { "@type": "Offer", price: "0", priceCurrency: "UYU" },
            areaServed: { "@type": "Country", name: "Uruguay" },
            author: { "@type": "Organization", name: "RouteEV", email: CONTACT_EMAIL },
          })}
        </script>
        {/* El bloque WebSite (el nombre del sitio en Google) está en
            index.html, para que venga en el HTML sin esperar al JavaScript. */}
      </Helmet>

      {/* <Link> y no <a href="#...">: ver la nota en LandingHeader. El foco se
          mueve a mano, que ScrollRestoration solo lleva el scroll. */}
      <Link
        to="#como-funciona"
        className={styles.salto}
        onClick={() => document.getElementById("como-funciona")?.focus({ preventScroll: true })}
      >
        {l.home.skip}
      </Link>
      <HomeHeader loggedIn={loggedIn} menuOpen={menuOpen} onMenuChange={setMenuOpen} />

      <main inert={menuOpen}>
        <TripStory />
        <Chargers />
        <Networks />
        <InCar />
        <GetApp />
        <HomeFaq />
      </main>

      <HomeFooter inert={menuOpen} />

      {/* Directo en el <body> para que el inert de la home no la alcance. Sin
          un Suspense propio: la home espera a que esté lista y no se ve un
          instante antes de quedar tapada. */}
      {welcome &&
        createPortal(
          <WelcomePage
            onContinue={() => {
              markWelcomeSeen();
              setWelcome(false);
            }}
          />,
          document.body
        )}
    </div>
  );
}
