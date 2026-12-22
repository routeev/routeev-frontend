import type { ReactNode } from "react";
import type { Parada, SimulateResult } from "../api/showroom";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconAlert, IconCheck } from "../map/panelIcons";
import { useFormat, type Format } from "./format";
import { IconXCircle } from "./showroomIcons";
import { numerarParadas, type TramoInfo } from "./simulationTimeline";
import { textoTarifa } from "./tarifaTexto";
import styles from "./SimulationResult.module.css";

type Tone = "ok" | "low" | "crit";

/** Con margen desde 15 %, como en el mapa; margen bajo de 10 a 14 %; crítico por debajo. */
function toneOf(pct: number): Tone {
  return pct >= 15 ? "ok" : pct >= 10 ? "low" : "crit";
}

interface SimulationResultProps {
  result: SimulateResult;
  tramos: TramoInfo[];
  startBattery: number;
  from: string;
  to: string;
}

/** Con cuánto llegás, cuánto tarda, cuánto sale y dónde parás. El mapa va aparte. */
export function SimulationResult({
  result,
  tramos,
  startBattery,
  from,
  to,
}: SimulationResultProps) {
  const { t, lang } = useTranslation();
  const tr = t.showroom.simulationResult;
  const f = useFormat();

  if (!result.llega) {
    return (
      <div className={styles.verdict}>
        <p>{tr.noBody(startBattery, to)}</p>
        <strong className={styles.no}>{tr.noTitle}</strong>
        <p className={styles.message} data-tone="crit">
          <IconXCircle />
          {tr.noWhy(startBattery >= 100)}
        </p>
      </div>
    );
  }

  const d = result.detalle;
  const pct = Math.round(result.bateria_llegada_pct);
  const tone = toneOf(pct);
  // Las paradas numeradas en el orden en que se hacen: la ida y después la vuelta.
  const stops = numerarParadas(tramos);
  const roundTrip = d.tramos.length > 1;
  const sinTarifa = d.recargas_sin_tarifa ?? 0;
  const list = new Intl.ListFormat(lang, { type: "conjunction" });
  const uyu = (value: number) => `$U ${f.n(value)}`;

  const time = [
    tr.driving(f.duration(d.conduccion_min)),
    d.trafico_min >= 1 && tr.traffic(f.duration(d.trafico_min)),
    d.recarga_min >= 1 && tr.charging(f.duration(d.recarga_min)),
  ].filter((part) => part !== false);
  const money = [
    d.costo_uyu_recargas != null
      ? tr.homeEnergy(uyu(d.costo_uyu_energia))
      : tr.energy(uyu(d.costo_uyu_energia)),
    d.costo_uyu_recargas != null &&
      d.costo_uyu_recargas > 0 &&
      tr.recharges(uyu(d.costo_uyu_recargas), stops.length - sinTarifa),
    d.peaje_uyu > 0 && tr.tolls(uyu(d.peaje_uyu), Number(d.peajes) || null),
  ].filter((part) => part !== false);

  return (
    <>
      <div className={styles.verdict}>
        <p>{roundTrip ? tr.returnWith(from) : tr.arriveWith(to)}</p>
        <strong data-tone={tone}>
          {pct}
          <small> %</small>
        </strong>
        <p className={styles.message} data-tone={tone}>
          {tone === "ok" ? <IconCheck size={20} /> : <IconAlert size={20} />}
          <span>
            <b>{tr.tone[tone]}.</b> {roundTrip ? tr.messageBack[tone] : tr.message[tone]}
          </span>
        </p>
      </div>

      <dl className={styles.figures}>
        <Figure label={tr.distance} value={`${f.n(d.distancia_km)} km`} />
        <Figure label={tr.time} value={f.duration(result.tiempo_total_min)}>
          {list.format(time)}
        </Figure>
        <Figure label={tr.cost} value={`≈ ${uyu(result.costo_uyu)}`}>
          {list.format(money)}
          {sinTarifa > 0 && `. ${tr.noTariff(sinTarifa)}`}
        </Figure>
      </dl>

      {roundTrip && (
        <ul className={styles.legs}>
          {d.tramos.map((tramo) => {
            const ida = tramo.tramo === "ida";
            const n = stops.filter((s) => s.tramo === tramo.tramo).length;
            return (
              <li key={tramo.tramo}>
                <b>{ida ? tr.outbound(to) : tr.return(from)}</b>
                <span>
                  {[
                    `${f.n(tramo.distancia_km)} km`,
                    f.duration(tramo.conduccion_min + tramo.trafico_min + tramo.recarga_min),
                    uyu(tramo.costo_uyu_total),
                    tr.stops(n),
                  ].join(", ")}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {stops.length > 0 ? (
        <ol className={styles.stops}>
          {stops.map((s) => (
            <Stop key={s.n} stop={s} n={s.n} roundTrip={roundTrip} f={f} />
          ))}
        </ol>
      ) : (
        <p className={styles.noStops}>{tr.noStops}</p>
      )}
    </>
  );
}

function Figure({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children?: ReactNode;
}) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
      {children && <dd className={styles.detail}>{children}</dd>}
    </div>
  );
}

interface StopProps {
  stop: Parada;
  n: number;
  roundTrip: boolean;
  f: Format;
}

function Stop({ stop: s, n, roundTrip, f }: StopProps) {
  const { t } = useTranslation();
  const tr = t.showroom.simulationResult;
  const limited = s.potencia_efectiva_kw != null && s.potencia_efectiva_kw < s.potencia_kw;
  const address = s.direccion ?? [s.ciudad, s.departamento].filter(Boolean).join(", ");
  const charger = [
    s.operador,
    limited
      ? tr.powerLimited(f.n(s.potencia_efectiva_kw!), f.n(s.potencia_kw))
      : `${f.n(s.potencia_kw)} kW`,
    s.conector,
  ]
    .filter(Boolean)
    .join(", ");
  const tariff = s.tarifa && textoTarifa(s.tarifa, t.showroom.tarifaTexto, f.n);

  return (
    <li>
      <i>{n}</i>
      <div>
        <h3>{tr.stopAt(s.nombre, roundTrip ? s.tramo : null)}</h3>
        <p>{[address, charger].filter(Boolean).join(". ")}.</p>
        {tariff?.ocupacion && <p>{tariff.ocupacion}</p>}
      </div>
      <p>
        <b>{f.duration(s.minutos)}</b>+{f.n(s.kwh, 1)} kWh
      </p>
      <p>
        <b>{s.costo_uyu != null ? `$U ${f.n(s.costo_uyu)}` : "—"}</b>
        {tariff?.precio}
      </p>
    </li>
  );
}
