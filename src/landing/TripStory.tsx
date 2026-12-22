import { useEffect, useRef } from "react";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconCar, IconNavigate, IconRetry } from "../map/panelIcons";
import { BatteryCells, DestinationPin, MapLabel, Stat, StopMarker, TripResult } from "./AppPreview";
import { PlanTripLink } from "../site/SiteHeader";
import { IconPause, IconPlay } from "./homeIcons";
import uruguayMap from "./img/uruguay.webp";
import styles from "./LandingPage.module.css";
import { mountTripFilm } from "./tripFilm";
import { MAP_HEIGHT, MAP_WIDTH } from "./tripRoute";

/**
 * Inicio y El viaje. Van juntos porque son un solo plano: la línea verde que
 * pasa por detrás del título es el arranque de la ruta que después se ve
 * entera. El HTML de acá es la escena quieta; tripFilm.ts mueve lo que lleva
 * data-p y completa los textos que cambian (los que acá están vacíos).
 */
export function TripStory() {
  const { t } = useTranslation();
  const { hero, trip } = t.landing;
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // jsdom no tiene ninguno de los dos; los navegadores que soporta el sitio, sí.
    if (!rootRef.current || !("IntersectionObserver" in window && "ResizeObserver" in window))
      return;
    return mountTripFilm(rootRef.current, trip.film);
  }, [trip.film]);

  return (
    <div ref={rootRef} className={styles.film}>
      <section className={styles.inicio} data-p="inicio" aria-labelledby="inicio-titulo">
        <svg className={[styles.trazo, styles.trazoInicio].join(" ")} aria-hidden="true">
          <path data-p="trazo" pathLength="1" />
        </svg>
        <div className={styles.cola} />
        <div className={styles.ancho}>
          <h1 id="inicio-titulo">
            <MapLabel text={hero.question} className={styles.pregunta} />{" "}
            <MapLabel text={hero.answer} className={styles.respuesta} />
          </h1>
          <div className={styles.bajada}>
            <p>{hero.subtitle}</p>
            <PlanTripLink className={styles.boton} />
          </div>
        </div>
      </section>

      <section
        id="como-funciona"
        className={styles.viaje}
        data-p="viaje"
        aria-labelledby="viaje-titulo"
        tabIndex={-1}
      >
        <h2 id="viaje-titulo" className="sr-only">
          {trip.title}
        </h2>
        <div className={styles.mapa} aria-hidden="true">
          <img data-p="tierra" src={uruguayMap} alt="" width={MAP_WIDTH} height={MAP_HEIGHT} />
          <div className={styles.velo} />
          <svg>
            <path data-p="borde" className={styles.ruta} stroke="#131c28" pathLength="1" />
            <path data-p="ruta" className={styles.ruta} stroke="#34e3a8" pathLength="1" />
            <g data-p="mvd">
              <circle r="9" fill="#131c28" />
              <circle r="7" fill="#fff" />
              <circle r="3" fill="#131c28" />
              <text className={styles.lugar} x="17" y="6">
                Montevideo
              </text>
            </g>
            <g data-p="auto">
              <circle r="22" fill="#3aa0ff" fillOpacity=".25" />
              <circle r="10" fill="#3aa0ff" stroke="#fff" strokeWidth="3" />
            </g>
            <g data-p="parada">
              <StopMarker />
            </g>
            <g data-p="rivera">
              <DestinationPin flag festive />
              <text className={styles.lugar} x="21" y="-16">
                Rivera
              </text>
            </g>
          </svg>
        </div>

        <div className={styles.ancho}>
          <ol className={styles.frases} data-p="frases">
            {trip.steps.map((step, i) => (
              <li key={i} data-on={i === 0 ? "" : undefined}>
                <MapLabel text={step} />
              </li>
            ))}
          </ol>

          <p className="sr-only">{trip.summary}</p>
          <div className={styles.app} data-p="app" aria-hidden="true">
            <div className={styles.asa} />
            <div className={styles.cuerpo} data-p="cuerpo">
              <PlanScreen />
              <div className={styles.pantalla} data-p="p2" hidden>
                <TripResult />
                <StopCard />
              </div>
              <LiveScreen />
            </div>
            <div className={styles.pieApp}>
              <div className={styles.accion} data-p="accion">
                <svg
                  className={styles.gira}
                  data-p="gira"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                >
                  <path d="M12 3a9 9 0 1 1-8.5 6" />
                </svg>
                <span className={styles.nave}>
                  <IconNavigate />
                </span>
                <span data-p="accion-t">{trip.film.calculate}</span>
              </div>
            </div>
          </div>

          <p className={styles.credito}>© OpenStreetMap · OpenFreeMap</p>
          <button className={styles.control} data-p="control" type="button" data-e="corre">
            <span className={styles.par}>
              <IconPause />
            </span>
            <span className={styles.ver}>
              <IconPlay />
            </span>
            <span className={styles.rep}>
              <IconRetry />
            </span>
            <span data-p="control-t">{trip.film.pause}</span>
          </button>
        </div>
      </section>
    </div>
  );
}

/** Primera pantalla: destino, auto y batería. */
function PlanScreen() {
  const { t } = useTranslation();
  const { trip } = t.landing;
  const small = [styles.chico, styles.negrita].join(" ");
  return (
    <div className={[styles.pantalla, styles.p1].join(" ")} data-p="p1">
      <div className={styles.grupo} style={{ gap: 12 }}>
        <div className={styles.t24}>{trip.whereTo}</div>
        <div className={[styles.caja, styles.puntas].join(" ")}>
          <div>
            <span className={styles.m}>
              <i className={styles.o} />
            </span>
            Montevideo
          </div>
          <div>
            <span className={styles.m}>
              <svg width="16" height="20" viewBox="-13 -36 26 36">
                <path
                  d="M0 0C-3-6-13-13-13-22a13 13 0 0 1 26 0C13-13 3-6 0 0z"
                  fill="var(--destino)"
                />
              </svg>
            </span>
            <span data-p="escribe" />
            <i className={styles.cursor} data-p="cursor" />
          </div>
        </div>
      </div>
      <div className={styles.grupo}>
        <div className={small}>{trip.vehicle}</div>
        <div className={[styles.caja, styles.auto].join(" ")}>
          <IconCar size={24} />
          <div>
            <div className={styles.negrita}>BYD Dolphin</div>
            <div className={styles.chico}>{trip.vehicleSpecs}</div>
          </div>
        </div>
      </div>
      <div className={styles.grupo}>
        <div className={styles.entre} style={{ alignItems: "baseline" }}>
          <span className={small}>{trip.batteryAtStart}</span>
          <span className={styles.num} style={{ fontSize: 32, lineHeight: 1 }}>
            100<small>%</small>
          </span>
        </div>
        <BatteryCells filled={10} />
      </div>
    </div>
  );
}

function StopCard() {
  const { t } = useTranslation();
  const { trip } = t.landing;
  return (
    <div className={styles.grupo} style={{ gap: 12 }}>
      <div className={styles.t16}>{trip.stops}</div>
      <div className={styles.caja}>
        <div style={{ display: "flex", gap: 12 }}>
          <span className={styles.n1}>1</span>
          <div>
            <div className={styles.negrita} style={{ lineHeight: 1.3 }}>
              ANCAP Paso de los Toros
            </div>
            <div className={styles.chico}>60 kW · CCS2</div>
          </div>
        </div>
        <div className={styles.tres}>
          <Stat value={trip.stopCharge} label={trip.stopChargeLabel} />
          <Stat value="40 min" label={trip.stopTimeLabel} />
          <Stat value="$ 587" label={trip.stopCostLabel} />
        </div>
      </div>
    </div>
  );
}

/** Tercera pantalla: el viaje en marcha. Los números los pone tripFilm. */
function LiveScreen() {
  const { t } = useTranslation();
  const { trip } = t.landing;
  return (
    <div className={styles.pantalla} data-p="p3" hidden>
      <div className={[styles.caja, styles.enviaje].join(" ")} data-p="enviaje">
        <div className={styles.entre}>
          <span className={styles.t}>
            <i />
            {trip.live}
          </span>
          <span className={[styles.num, styles.chico].join(" ")} data-p="pct" />
        </div>
        <div className={styles.pista}>
          <i data-p="barra" />
        </div>
        <div className={styles.datos}>
          <Stat
            value={
              <>
                <span data-p="km" />
                <small>{trip.ofKm}</small>
              </>
            }
            label={trip.travelled}
          />
          <Stat
            value={
              <>
                <span data-p="bat" />
                <small>%</small>
              </>
            }
            label={trip.battery}
          />
          <Stat value={<span data-p="min" />} label={trip.elapsed} />
          <Stat
            value={
              <>
                <span data-p="vel" />
                <small>km/h</small>
              </>
            }
            label={trip.speed}
          />
        </div>
        <div className={styles.estado} data-p="estado" />
      </div>
    </div>
  );
}
