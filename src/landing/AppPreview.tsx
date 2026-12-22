import { Fragment, type ReactNode, type Ref } from "react";
import { useTranslation } from "../i18n/LanguageProvider";
import { ConnectorIcon } from "../map/connectorIcons";
import { IconCheck } from "../map/panelIcons";
import { useSeason } from "../season/season";
import styles from "./LandingPage.module.css";

/**
 * Piezas de la app dibujadas para la home. Las comparten la película, la
 * ficha de picos y los dos teléfonos, para que muestren exactamente lo mismo.
 * Son ilustración: quien las usa pone aria-hidden y las cuenta en un texto.
 */

interface MapLabelProps {
  text: string;
  className?: string;
  /** Para medir dónde termina el primer renglón (ver GetApp). */
  firstLineRef?: Ref<HTMLSpanElement>;
}

/**
 * Un título escrito como el nombre de un lugar en un mapa, con un halo del
 * color del fondo que corta la ruta que pasa por detrás. "\n" corta renglón.
 */
export function MapLabel({ text, className, firstLineRef }: MapLabelProps) {
  return (
    <span className={[styles.rotulo, className].filter(Boolean).join(" ")} data-texto={text}>
      <span>
        {text.split("\n").map((line, i) =>
          i === 0 ? (
            <span key={i} ref={firstLineRef}>
              {line}
            </span>
          ) : (
            <Fragment key={i}>
              <br /> {line}
            </Fragment>
          )
        )}
      </span>
    </span>
  );
}

/** El destino: mismo pin violeta con bandera que en /app. */
export function DestinationPin({
  flag = false,
  festive = false,
}: {
  flag?: boolean;
  /** En la home, durante la edición Navidad la bandera es una estrella. */
  festive?: boolean;
}) {
  const star = useSeason() !== null && festive;
  return (
    <>
      <path
        d="M0 0C-3-6-13-13-13-22a13 13 0 0 1 26 0C13-13 3-6 0 0z"
        fill="#b18cf2"
        stroke="#131c28"
        strokeWidth="2"
      />
      {star && (
        <path
          d="M0-32.5l3 6.2 6.8.9-5 4.700 1.300 6.700L0-17.300l-6.100 3.300 1.300-6.700-5-4.700 6.800-.9z"
          fill="#ffd27a"
        />
      )}
      {flag && !star && (
        <path
          d="M-4-15v-14M-4-29h9l-2 3.5 2 3.5h-9"
          fill="none"
          stroke="#1c0f33"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
    </>
  );
}

/** La parada de carga, con su número de orden. */
export function StopMarker() {
  return (
    <>
      <rect
        x="-14"
        y="-14"
        width="28"
        height="28"
        rx="5"
        fill="#f2a154"
        stroke="#131c28"
        strokeWidth="2.5"
      />
      <text y="6" textAnchor="middle" fill="#2b1703" style={{ font: "700 17px var(--titulo)" }}>
        1
      </text>
    </>
  );
}

/** Los diez tramos de la batería. */
export function BatteryCells({ filled }: { filled: number }) {
  return (
    <div className={styles.celdas}>
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} className={i < filled ? styles.si : undefined} />
      ))}
    </div>
  );
}

export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div>
      <div className={styles.num}>{value}</div>
      <div className={styles.chico}>{label}</div>
    </div>
  );
}

/** El resultado de Montevideo a Rivera, hasta el tiempo y el costo. */
export function TripResult() {
  const { t } = useTranslation();
  const r = t.landing.trip;
  return (
    <>
      <div>
        <div className={[styles.chico, styles.negrita].join(" ")}>{r.carAndCharge}</div>
        <div className={styles.entre}>
          <span className={styles.t24}>Montevideo → Rivera</span>
          <span className={styles.negrita} style={{ color: "var(--verde)", fontSize: 14 }}>
            {r.edit}
          </span>
        </div>
      </div>
      <div className={[styles.caja, styles.grupo].join(" ")} style={{ gap: 12 }}>
        <div className={[styles.entre, styles.chico, styles.negrita].join(" ")}>
          <span>{r.arriveWith}</span>
          <span style={{ color: "var(--verde)" }}>{r.goodMargin}</span>
        </div>
        <div
          className={styles.num}
          style={{ fontSize: 56, lineHeight: 1, letterSpacing: "-.03em" }}
        >
          19<small>%</small>
        </div>
        <BatteryCells filled={1} />
        <div className={styles.aviso}>
          <IconCheck size={18} strokeWidth={2} />
          {r.goodMarginMessage}
        </div>
      </div>
      <div className={styles.dos}>
        <div className={styles.caja}>
          <Stat value="6 h 55 min" label={r.time} />
        </div>
        <div className={styles.caja}>
          <Stat value={r.totalCost} label={r.cost} />
        </div>
      </div>
    </>
  );
}

export type PlugStatus = "free" | "charging" | "unavailable";

const STATUS_CLASS: Record<PlugStatus, string | undefined> = {
  free: undefined,
  charging: styles.c,
  unavailable: styles.r,
};

/**
 * Los cuatro picos de la estación de ejemplo. Es inventada y lo dice: con el
 * nombre de una real, el estado se leería como el de hoy.
 */
export function StationPlugs({
  second,
  justFreed = false,
}: {
  /** El pico 2 es el que se libera a la vista (ver Chargers). */
  second: PlugStatus;
  justFreed?: boolean;
}) {
  const { t } = useTranslation();
  const c = t.landing.chargers;
  const plugs: { type: string; label: string; spec: string; status: PlugStatus }[] = [
    { type: "CCS2", label: "CCS2", spec: "DC · 60 kW", status: "free" },
    { type: "CCS2", label: "CCS2", spec: "DC · 60 kW", status: second },
    { type: "CCS2", label: "CCS2", spec: "DC · 60 kW", status: "unavailable" },
    { type: "Tipo 2", label: c.type2, spec: "AC · 22 kW", status: "free" },
  ];
  const free = plugs.filter((p) => p.status === "free").length;

  return (
    <>
      <div>
        {" "}
        <div className={styles.cabeza}>
          <span>{c.plugs}</span>
          <b>{c.freeCount(free)}</b>
        </div>
        <div className={styles.tramos}>
          {plugs.map((p, i) => (
            <i key={i} className={STATUS_CLASS[p.status]} />
          ))}
        </div>
      </div>{" "}
      <div className={styles.filas}>
        {plugs.map((p, i) => (
          <div
            key={i}
            className={[styles.fila, STATUS_CLASS[p.status], justFreed && i === 1 && styles.recien]
              .filter(Boolean)
              .join(" ")}
          >
            <i className={styles.gl} />
            <ConnectorIcon tipo={p.type} />
            <div>
              <b>{c.plug(i + 1)}</b>
              <small>
                {p.label} · {p.spec}
              </small>
            </div>
            <span className={styles.es}>{c[p.status]}</span>
          </div>
        ))}
      </div>
    </>
  );
}
