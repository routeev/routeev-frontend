import { useState, type CSSProperties } from "react";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconAlert, IconCheck } from "../map/panelIcons";
import styles from "./BatteryDemo.module.css";
import { DISTANCIA_KM, ESCENARIOS, type CargaSalida } from "./ejemploViaje";

const START_CHARGES: CargaSalida[] = [100, 80, 60];

/**
 * "La autonomía real no es la del folleto": el mismo viaje con tres cargas
 * de salida, en la tarjeta de resultado de /app. Lo único interactivo de la
 * landing además del menú.
 */
export function BatteryDemo() {
  const { t, lang } = useTranslation();
  const b = t.landing.battery;
  const [start, setStart] = useState<CargaSalida>(100);
  const s = ESCENARIOS[start];
  // El motor apunta a llegar con margen en los tres casos: lo que cambia
  // al salir con menos batería son las paradas, el tiempo y el costo.
  const ok = s.llegada >= 15;
  const MarginIcon = ok ? IconCheck : IconAlert;

  return (
    <section aria-labelledby="bateria-titulo" className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.text}>
          <h2 id="bateria-titulo" className={styles.title}>
            {b.title}
          </h2>
          <p className={styles.body}>{b.body}</p>
          <div className={styles.picker}>
            <span id="bateria-pregunta" className={styles.question}>
              {b.question}
            </span>
            <div role="group" aria-labelledby="bateria-pregunta" className={styles.segmented}>
              {START_CHARGES.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={start === value}
                  onClick={() => setStart(value)}
                >
                  {value}
                  <span className={styles.unit}>%</span>
                </button>
              ))}
            </div>
            <span className={styles.sample}>{b.sample}</span>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.od}>
            <span className={styles.originDot} aria-hidden="true" />
            <span>Montevideo</span>
            <span className={styles.odLine} aria-hidden="true" />
            <span className={styles.destDiamond} aria-hidden="true" />
            <span>Rivera</span>
            <span className={styles.distance}>{DISTANCIA_KM} km</span>
          </div>

          <div role="img" aria-label={b.routeAria(s.paradas.length)} className={styles.strip}>
            <div className={styles.stripLine} />
            <span className={styles.stripOrigin} />
            <span className={styles.stripDest} />
            {s.paradas.map((stop, i) => (
              <div
                key={stop.ciudad}
                className={styles.stop}
                // La tira es un esquema: una parada pegada al origen o al
                // destino taparía su punta y su nombre se saldría de la
                // tarjeta, así que se dibuja entre el 12 y el 88 %.
                style={{ "--at": Math.min(0.88, Math.max(0.12, stop.at)) } as CSSProperties}
              >
                <span className={styles.stopSquare}>{i + 1}</span>
                <span className={styles.stopText}>
                  <span className={styles.stopName}>{stop.ciudad}</span>
                  <span className={styles.stopMinutes}>{stop.minutos} min</span>
                </span>
              </div>
            ))}
          </div>

          <div className={styles.arrive}>
            <div className={styles.arriveHead}>
              <span>{b.arriveWith}</span>
              <span className={ok ? styles.toneOk : styles.toneLow}>
                <MarginIcon size={16} />
                {ok ? b.goodMargin : b.lowMargin}
              </span>
            </div>
            <span aria-live="polite" className={styles.arriveValue}>
              {s.llegada}
              <span className={styles.arriveUnit}>%</span>
            </span>
            <div className={styles.track}>
              <div
                className={ok ? styles.fillOk : styles.fillLow}
                style={{ width: `${s.llegada}%` }}
              />
            </div>
            <div className={ok ? styles.messageOk : styles.messageLow}>
              <MarginIcon size={18} />
              <span>{ok ? b.goodMarginMessage : b.lowMarginMessage}</span>
            </div>
          </div>

          <div className={styles.stats}>
            <div className={styles.stat}>
              <span className={styles.statValue}>
                {s.horas}
                <span className={styles.statUnitH}>h</span>
                {String(s.minutos).padStart(2, "0")}
              </span>
              <span className={styles.statLabel}>{b.time}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>
                <span className={styles.statUnitCost}>≈ $U</span>
                {s.costo.toLocaleString(lang === "es" ? "es-UY" : "en-US")}
              </span>
              <span className={styles.statLabel}>{b.cost}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{s.paradas.length}</span>
              <span className={styles.statLabel}>{b.stops}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
