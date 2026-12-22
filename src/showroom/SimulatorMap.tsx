import type { Destino } from "../api/showroom";
import { useTranslation } from "../i18n/LanguageProvider";
import { DestinationPin } from "../landing/AppPreview";
import uruguayMap from "../landing/img/uruguay.webp";
import { MAP_HEIGHT, MAP_WIDTH } from "../landing/tripRoute";
import styles from "./TripSimulator.module.css";

// La misma proyección que scripts/estaciones-landing.mjs: Mercator, ajustado a
// la frontera dibujada en img/uruguay.webp.
const SCALE = 119.46;
const mercator = (lat: number) =>
  (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;

function project({ lat, lon }: Destino): [x: number, y: number] | null {
  if (lat == null || lon == null) return null;
  return [SCALE * (lon + 56) + 493.25, 387.44 - SCALE * (mercator(lat) - mercator(-33))];
}

/** A partir de acá un nombre a la derecha del punto se sale del dibujo. */
const FAR_EAST = 640;

interface SimulatorMapProps {
  from: Destino | undefined;
  to: Destino | undefined;
}

/** El país con el origen y el destino elegidos, antes de calcular. */
export function SimulatorMap({ from, to }: SimulatorMapProps) {
  const { t } = useTranslation();
  const a = from && project(from);
  const b = to && from?.id !== to.id ? project(to) : null;
  // Dos ciudades pegadas: el nombre del origen baja para no pisar el otro.
  const close = a && b && Math.hypot(a[0] - b[0], a[1] - b[1]) < 90;
  const label = (x: number, offset: number) =>
    x > FAR_EAST ? { x: x - offset, textAnchor: "end" as const } : { x: x + offset };

  return (
    <svg
      className={styles.country}
      viewBox="150 10 760 710"
      role="img"
      aria-label={t.showroom.simulationForm.mapAria(from?.nombre ?? "", to?.nombre ?? "")}
    >
      <image href={uruguayMap} width={MAP_WIDTH} height={MAP_HEIGHT} />
      {a && (
        <>
          <circle cx={a[0]} cy={a[1]} r="11" />
          <text {...label(a[0], 21)} y={a[1] + (close ? 34 : 9)}>
            {from.nombre}
          </text>
        </>
      )}
      {b && (
        <>
          <g transform={`translate(${b.join(" ")}) scale(1.6)`}>
            <DestinationPin flag />
          </g>
          <text {...label(b[0], 34)} y={b[1] - 18}>
            {to!.nombre}
          </text>
        </>
      )}
    </svg>
  );
}
