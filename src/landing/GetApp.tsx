import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconNavigate } from "../map/panelIcons";
import { APP_STORE_URL, BADGES, GOOGLE_PLAY_URL, detectMobileOs } from "../welcome/stores";
import { DestinationPin, MapLabel, StationPlugs, StopMarker, TripResult } from "./AppPreview";
import { IconBattery, IconSignal, IconWifi } from "./homeIcons";
import uruguayMap from "./img/uruguay.webp";
import styles from "./LandingPage.module.css";
import { StreetMap } from "./StreetMap";
import { DESTINATION, ORIGIN, ROUTE, STOP_AT, pointAt, type Point } from "./tripRoute";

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
            <DestinationPin flag />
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

function Iphone() {
  const { t } = useTranslation();
  return (
    <div className={[styles.tel, styles.ios].join(" ")}>
      {[styles.a, styles.b, styles.c, styles.d].map((side) => (
        <i key={side} className={[styles.bt, side].join(" ")} />
      ))}
      <div className={styles.vidrio}>
        <div className={styles.sis}>
          <b>9:41</b>
          <span>
            <IconSignal />
            <IconWifi />
            <IconBattery />
          </span>
        </div>
        <i className={styles.isla} />
        <TripMiniMap />
        <div className={styles.hoja}>
          <TripResult />
          <div className={styles.accion} data-modo="inicia">
            <span className={styles.nave}>
              <IconNavigate />
            </span>
            {t.landing.trip.film.start}
          </div>
        </div>
      </div>
    </div>
  );
}

function Android() {
  const { t } = useTranslation();
  return (
    <div className={[styles.tel, styles.and].join(" ")}>
      {[styles.e, styles.f].map((side) => (
        <i key={side} className={[styles.bt, side].join(" ")} />
      ))}
      <div className={styles.vidrio}>
        <div className={styles.sis}>
          <b>9:41</b>
          <span>
            <IconWifi />
            <IconSignal />
            <IconBattery />
          </span>
        </div>
        <i className={styles.camara} />
        <div className={styles.mini}>
          <StreetMap viewBox="600 20 190 179" sample />
        </div>
        <div className={styles.hoja}>
          <div className={styles.t24}>{t.landing.chargers.station}</div>
          <StationPlugs second="free" />
        </div>
      </div>
    </div>
  );
}

// El mapa del viaje en el iPhone: el mismo de TripStory, encuadrado entero.
const MINI = { width: 366, height: 350, scale: 0.34, centerX: 500, centerY: 329 };
const MINI_X = MINI.width / 2 - MINI.centerX * MINI.scale;
const MINI_Y = MINI.height / 2 - MINI.centerY * MINI.scale;
const inMini = ([x, y]: Point) =>
  `${(x * MINI.scale + MINI_X).toFixed(1)} ${(y * MINI.scale + MINI_Y).toFixed(1)}`;
const MINI_ROUTE = `M${ROUTE.map(inMini).join("L")}`;

function TripMiniMap() {
  return (
    <div className={styles.mini}>
      <img
        src={uruguayMap}
        alt=""
        style={{ transform: `translate(${MINI_X}px,${MINI_Y}px) scale(${MINI.scale})` }}
      />
      <svg>
        <path className={styles.ruta} stroke="#131c28" strokeWidth="8" d={MINI_ROUTE} />
        <path className={styles.ruta} stroke="#34e3a8" strokeWidth="4" d={MINI_ROUTE} />
        <g transform={`translate(${inMini(ORIGIN)})`}>
          <circle r="8" fill="#131c28" />
          <circle r="6" fill="#fff" />
          <text className={styles.lugar} x="14" y="5">
            Montevideo
          </text>
        </g>
        <g transform={`translate(${inMini(DESTINATION)})`}>
          <DestinationPin />
          <text className={styles.lugar} x="19" y="-12">
            Rivera
          </text>
        </g>
        <g transform={`translate(${inMini(pointAt(STOP_AT))}) scale(.7)`}>
          <StopMarker />
        </g>
      </svg>
    </div>
  );
}
