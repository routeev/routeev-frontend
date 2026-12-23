import { useState } from "react";
import type { FichaEstacion, PrecioEstacion } from "../api/graph";
import { useTranslation } from "../i18n/LanguageProvider";
import ui from "./panel.module.css";
import styles from "./StationDetailPanel.module.css";

/** Cuántos comercios se ven sin tocar nada. */
const CERCA_CERRADO = 3;

export function StationPrecio({ precios }: { precios: PrecioEstacion[] }) {
  const { t, lang } = useTranslation();
  const p = t.map.panel.price;
  const plata = (n: number) =>
    n.toLocaleString(lang === "es" ? "es-UY" : "en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <section className={styles.section}>
      <h3 className={ui.sectionTitle}>{p.title}</h3>
      {precios.length === 0 ? (
        <p className={ui.muted}>{p.unknown}</p>
      ) : (
        <dl className={styles.info}>
          {precios.map((fila) => {
            const hayRango = fila.uyu_kwh_max > fila.uyu_kwh_min;
            const extras = [
              fila.por_horario && p.byHour,
              fila.cargo_base_uyu > 0 && p.base(plata(fila.cargo_base_uyu)),
              fila.ocupacion_uyu_min != null && p.idle(plata(fila.ocupacion_uyu_min)),
              fila.estacionamiento_uyu_min != null &&
                p.parking(plata(fila.estacionamiento_uyu_min)),
            ].filter((x): x is string => typeof x === "string");
            return (
              <div key={fila.modalidad ?? "unica"}>
                <dt>
                  {fila.aproximada ? p.approx : fila.modalidad ? p.mode[fila.modalidad] : p.energy}
                </dt>
                <dd>
                  {p.perKwh(plata(fila.uyu_kwh_min), hayRango ? plata(fila.uyu_kwh_max) : null)}
                  {extras.map((x) => (
                    <small key={x} className={styles.extra}>
                      {x}
                    </small>
                  ))}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </section>
  );
}

export function StationCerca({ cerca }: { cerca: FichaEstacion["cerca"] }) {
  const { t } = useTranslation();
  const [abierto, setAbierto] = useState(false);
  const sc = t.map.tripDashboard.stopCard;
  const sp = t.map.panel.stations;
  if (cerca.length === 0) return null;

  return (
    <section className={styles.section}>
      <h3 className={ui.sectionTitle}>{t.map.panel.trip.nearby}</h3>
      <dl className={styles.info}>
        {(abierto ? cerca : cerca.slice(0, CERCA_CERRADO)).map((c, i) => (
          <div key={i} className={styles.near}>
            <dt>{c.nombre}</dt>
            <dd>
              {[sc.poiCategoria[c.categoria], sc.poiDist(c.dist_m)].filter(Boolean).join(", ")}
            </dd>
          </div>
        ))}
      </dl>
      {cerca.length > CERCA_CERRADO && (
        <button
          type="button"
          className={`${ui.linkAction} ${styles.nearMore}`}
          aria-expanded={abierto}
          onClick={() => setAbierto((a) => !a)}
        >
          {abierto ? t.map.stationPicos.verMenos : sp.seeAllNearby(cerca.length)}
        </button>
      )}
    </section>
  );
}
