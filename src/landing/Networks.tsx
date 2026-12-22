import { useState, type PointerEvent } from "react";
import { useTranslation } from "../i18n/LanguageProvider";
import { MapLabel } from "./AppPreview";
import uruguayMap from "./img/uruguay.webp";
import styles from "./LandingPage.module.css";
import { STATION_NETWORKS } from "./stationsMap";

const TOTAL = STATION_NETWORKS.reduce((sum, { count }) => sum + count, 0);

// Un solo trazo por red: tramos de largo casi cero con punta redonda, que se
// dibujan como puntos.
const DOTS = STATION_NETWORKS.map(({ dots }) =>
  dots.replace(/(\d+) (-?\d+) ?/g, (_, x: string, y: string) => `M${x} ${y}h.01`)
);

// Para ubicarse; todas afuera del país, donde no tapan puntos.
const CITIES = [
  { name: "Salto", x: 238, y: 166, anchor: "end" },
  { name: "Rivera", x: 568, y: 88, anchor: "start" },
  { name: "Colonia", x: 254, y: 618, anchor: "end" },
  { name: "Montevideo", x: 472, y: 700, anchor: "middle" },
  { name: "Punta del Este", x: 640, y: 700, anchor: "middle" },
] as const;

const ALL = -1;

/** Las redes: se elige una y en el mapa quedan encendidas sus estaciones. */
export function Networks() {
  const { t } = useTranslation();
  const n = t.landing.networks;
  const [selected, setSelected] = useState(ALL);
  // Con mouse alcanza con pasar por encima; el clic la deja fija.
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? selected;

  const options = [
    { id: ALL, name: n.all, count: TOTAL },
    ...STATION_NETWORKS.map(({ name, count }, id) => ({ id, name: name ?? n.others, count })),
  ];

  return (
    <section id="redes" aria-labelledby="redes-titulo" className={styles.redes}>
      <div className={styles.ancho}>
        <div className={styles.redesTexto}>
          <h2 id="redes-titulo" className={styles.gran}>
            <MapLabel text={n.title} />
          </h2>
          <p>{n.subtitle}</p>
        </div>
        <ul className={styles.listaRedes} aria-label={n.listLabel}>
          {options.map(({ id, name, count }) => (
            <li key={id}>
              <button
                type="button"
                aria-pressed={selected === id}
                onClick={() => setSelected(id)}
                onPointerEnter={(e: PointerEvent) => e.pointerType === "mouse" && setHovered(id)}
                onPointerLeave={() => setHovered(null)}
              >
                <span>{name}</span> <b>{count}</b>{" "}
                <span className="sr-only">{count === 1 ? n.station : n.stations}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className={styles.mapaRedes} aria-hidden="true">
          <svg viewBox="150 -16 690 736">
            <image href={uruguayMap} width="1000" height="760" />
            {/* Todas apagadas por debajo, para que ninguna tape a las elegidas. */}
            <path d={DOTS.join("")} className={styles.puntosTodos} />
            {DOTS.map((d, i) => (
              <path
                key={i}
                d={d}
                data-on={active === ALL ? undefined : active === i}
                className={styles.puntos}
              />
            ))}
            {CITIES.map(({ name, x, y, anchor }) => (
              <text key={name} x={x} y={y} textAnchor={anchor}>
                {name}
              </text>
            ))}
          </svg>
        </div>
        <p className={styles.creditoM}>© OpenStreetMap · OpenFreeMap</p>
      </div>
    </section>
  );
}
