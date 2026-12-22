import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../i18n/LanguageProvider";
import { APP_STORE_URL, BADGES, GOOGLE_PLAY_URL, detectMobileOs } from "../welcome/stores";
import { DestinationPin, MapLabel } from "./AppPreview";
import styles from "./LandingPage.module.css";
import { Android, Iphone } from "./Phones";
import { ROUTE, type Point } from "./tripRoute";

/**
 * Descarga: la ruta llega al destino, justo después de «Llegaste.». El trazo
 * depende de dónde cae esa palabra, así que se mide y se vuelve a calcular
 * cuando cambia el tamaño (o el idioma, o cuando entra la tipografía).
 */
export function GetApp() {
  const { t, lang } = useTranslation();
  const g = t.landing.getApp;
  const sectionRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const phonesRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const pinRef = useRef<SVGGElement>(null);
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("ResizeObserver" in window)) return;
    let alive = true;

    function draw() {
      if (!alive || !section || !wordRef.current || !phonesRef.current) return;
      const box = section.getBoundingClientRect();
      const word = wordRef.current.getBoundingClientRect();
      const small = window.innerWidth < 900;
      const size = word.height;
      const x = word.right - box.left + size * 0.46;
      const y = word.bottom - box.top - size * 0.24;
      const s = small ? 7.5 : Math.min(10.5, box.width / 137);
      const bottom = small
        ? phonesRef.current.getBoundingClientRect().top - box.top + 160
        : box.height + 200;
      // Al último tramo se le saca la entrada a la ciudad: así de cerca, se
      // vería como un gancho.
      const [endX, endY] = [550, 94];
      const points = ROUTE.slice(0, -1)
        .map((p): Point => [(p[0] - endX) * s + x, (p[1] - endY) * s + y])
        .filter((p) => p[1] < bottom)
        .map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`);
      pathRef.current?.setAttribute("d", `M${points.join("L")}`);
      pathRef.current?.setAttribute("stroke-width", (4.2 * s).toFixed(1));
      pinRef.current?.setAttribute(
        "transform",
        `translate(${x.toFixed(1)} ${(y + 4).toFixed(1)}) scale(${(size / 40).toFixed(2)})`
      );
    }

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(section);
    void document.fonts?.ready.then(draw);
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, [lang]);

  useEffect(() => {
    if (!sectionRef.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setArrived(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -45% 0px" }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    // id="app": a esta sección llega el "Bajar la app" del resto del sitio (/#app).
    <section
      ref={sectionRef}
      id="app"
      aria-labelledby="app-titulo"
      className={[styles.descarga, arrived && styles.llegoYa].filter(Boolean).join(" ")}
    >
      <svg className={styles.trazo} aria-hidden="true">
        <path ref={pathRef} pathLength="1" />
        <g ref={pinRef}>
          <g className={styles.meta}>
            <DestinationPin flag festive />
          </g>
        </g>
      </svg>
      <div className={styles.ancho}>
        <h2 id="app-titulo">
          <MapLabel text={g.title} firstLineRef={wordRef} />
        </h2>
        <StoreBadges />
        <p className="sr-only">{g.summary}</p>
        <div ref={phonesRef} className={styles.telefonos} aria-hidden="true">
          <Iphone />
          <Android />
        </div>
      </div>
    </section>
  );
}

/** Los distintivos oficiales; primero el de la tienda del celular que se está usando. */
function StoreBadges() {
  const { t, lang } = useTranslation();
  const badges = BADGES[lang];
  const stores = [
    { url: APP_STORE_URL, badge: badges.appStore, alt: t.welcome.stores.appStoreAlt },
    { url: GOOGLE_PLAY_URL, badge: badges.googlePlay, alt: t.welcome.stores.googlePlayAlt },
  ];
  if (detectMobileOs(navigator.userAgent) === "android") stores.reverse();
  return (
    <div className={styles.tiendas}>
      {stores.map(({ url, badge, alt }) => (
        <a key={url} href={url}>
          <img {...badge} alt={alt} />
        </a>
      ))}
    </div>
  );
}
