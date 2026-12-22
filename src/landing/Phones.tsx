import { useTranslation } from "../i18n/LanguageProvider";
import { IconNavigate } from "../map/panelIcons";
import { DestinationPin, StationPlugs, StopMarker, TripResult } from "./AppPreview";
import { IconBattery, IconSignal, IconWifi } from "./homeIcons";
import uruguayMap from "./img/uruguay.webp";
import styles from "./LandingPage.module.css";
import { StreetMap } from "./StreetMap";
import { DESTINATION, ORIGIN, ROUTE, STOP_AT, pointAt, type Point } from "./tripRoute";

// Los dos teléfonos de la descarga, que también usa la bienvenida. Fuera de
// la home necesitan un contenedor con la clase `piezas` (los colores).

/** iPhone con el resultado del viaje de ejemplo. Ilustración: va con aria-hidden. */
export function Iphone() {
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

/** Android con los picos de la estación de ejemplo. */
export function Android() {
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
