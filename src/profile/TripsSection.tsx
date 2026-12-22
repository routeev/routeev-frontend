import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  CONSUMPTION_PERIODS,
  getConsumption,
  getHistory,
  getMonthlyStats,
  getVehicleStats,
  type ConsumptionPeriod,
  type ConsumptionTrip,
  type HistoryEntry,
  type MonthlyStat,
  type VehicleStat,
} from "../api/route";
import { listVehicles, type Vehicle } from "../api/vehicles";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconChevronDown } from "../map/panelIcons";
import { Pino } from "../season/NavidadDecor";
import { useFormat, type Format } from "../showroom/format";
import { certaintyPointsFromRoute } from "./historyCertainty";
import { LoadError } from "./parts";
import { IconMap } from "./profileIcons";
import styles from "./TripsSection.module.css";
import ui from "./ui.module.css";

const HISTORY_PAGE = 10;

export function TripsSection() {
  const { t } = useTranslation();
  const tr = t.profile.trips;
  const history = useQuery({ queryKey: ["history"], queryFn: getHistory });
  const monthly = useQuery({ queryKey: ["monthlyStats"], queryFn: getMonthlyStats });
  const byCar = useQuery({ queryKey: ["vehicleStats"], queryFn: getVehicleStats });
  const vehicles = useQuery({ queryKey: ["vehicles"], queryFn: listVehicles });

  const queries = [history, monthly, byCar];
  const loading = queries.some((q) => q.isPending);
  const failed = queries.some((q) => q.isError);
  const empty = !loading && !failed && !history.data?.length && !monthly.data?.length;

  return (
    <section aria-labelledby="h-viajes">
      <h2 id="h-viajes" className="sr-only">
        {tr.title}
      </h2>

      {loading ? (
        <div role="status" aria-label={tr.loading} className={styles.loading}>
          <div className={`${ui.skeleton} ${styles.skeletonBig}`} />
          <div className={`${ui.skeleton} ${styles.skeletonRow}`} />
          <div className={`${ui.skeleton} ${styles.skeletonRow}`} />
        </div>
      ) : failed ? (
        <LoadError
          title={tr.error}
          onRetry={() => queries.forEach((q) => q.isError && void q.refetch())}
        />
      ) : empty ? (
        <div className={ui.empty}>
          <Pino size={104} />
          <h3 className={ui.emptyTitle}>{tr.emptyTitle}</h3>
          <p className={ui.emptyBody}>{tr.emptyBody}</p>
          <Link to="/app" className={ui.primary}>
            {tr.goMap}
          </Link>
        </div>
      ) : (
        <Consumption history={history.data ?? []} vehicles={vehicles.data ?? []}>
          <Months stats={monthly.data ?? []} />
          {(byCar.data?.length ?? 0) >= 2 && <ByCar stats={byCar.data!} />}
        </Consumption>
      )}
    </section>
  );
}

function monthName(t: ReturnType<typeof useTranslation>["t"], key: string) {
  const [year, month] = key.split("-");
  return `${t.profile.trips.monthsLong[Number(month) - 1]} ${year}`;
}

const orDash = (value: number | null | undefined, show: (v: number) => string) =>
  value == null ? "—" : show(value);

/** Un renglón por mes calendario, para desplegar. El consumo de un período está arriba, en Consumption. */
function Months({ stats }: { stats: MonthlyStat[] }) {
  const { t } = useTranslation();
  const tr = t.profile.trips;
  const f = useFormat();
  const sorted = [...stats].sort((a, b) => b.month.localeCompare(a.month));
  if (!sorted.length) return null;

  return (
    <div>
      <h3 className={styles.heading}>{tr.byMonth}</h3>
      <ul className={styles.list}>
        {sorted.map((m) => (
          <Month key={m.month} stat={m} label={monthName(t, m.month)} f={f} />
        ))}
      </ul>
    </div>
  );
}

function Month({ stat, label, f }: { stat: MonthlyStat; label: string; f: Format }) {
  const { t } = useTranslation();
  const tr = t.profile.trips;
  const [open, setOpen] = useState(false);
  const detailId = useId();
  const km = stat.total_distance_km;
  const cost = stat.total_cost_uyu;
  const perKm = km && cost != null ? cost / km : null;
  const values = [
    f.n(stat.trip_count),
    orDash(km, (v) => `${f.n(Math.round(v))} km`),
    orDash(stat.total_energy_kwh, (v) => `${f.n(v, 1)} kWh`),
    f.n(stat.total_recharges),
    orDash(stat.avg_distance_km, (v) => `${f.n(Math.round(v))} km`),
    orDash(stat.avg_cost_uyu, (v) => `$U ${f.n(Math.round(v))}`),
    orDash(perKm, (v) => `$U ${f.n(v, 2)}`),
  ];

  return (
    <li>
      <button
        type="button"
        className={styles.monthToggle}
        aria-expanded={open}
        aria-controls={open ? detailId : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{label}</span>{" "}
        <span className={styles.monthCost}>{orDash(cost, (v) => `$U ${f.n(Math.round(v))}`)}</span>
        <IconChevronDown size={18} />
      </button>
      {open && (
        <dl id={detailId} className={styles.monthDetail}>
          {tr.monthDetail.map((name, i) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{values[i]}</dd>
            </div>
          ))}
        </dl>
      )}
    </li>
  );
}

/** Lo que anduvo y gastó cada auto, en números. */
function ByCar({ stats }: { stats: VehicleStat[] }) {
  const { t } = useTranslation();
  const tr = t.profile.trips;
  const f = useFormat();

  return (
    <div>
      <h3 className={styles.heading}>{tr.byCar}</h3>
      <ul className={styles.list}>
        {stats.map((s) => {
          const km = s.total_distance_km ?? 0;
          const cost = s.total_cost_uyu;
          // Con dos decimales: redondeado a pesos, $U 1,45 salía como "$ 1".
          const perKm = s.cost_uyu_per_km ?? (km && cost != null ? cost / km : null);
          return (
            <li key={s.vehicle_name} className={styles.byCar}>
              <p>
                <span>{s.vehicle_name}</span> <span>{f.n(Math.round(km))} km</span>
              </p>
              <p>
                <span>
                  {tr.tripsCount(s.trip_count)}
                  {cost != null && `, $U ${f.n(Math.round(cost))}`}
                </span>{" "}
                {perKm != null && <span>{tr.perKm(f.n(perKm, 2))}</span>}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * Consumo de un período (24 h, semana, mes, año, todo): lo que gastaste, sus
 * cifras y los viajes. `children` va al costado (por mes y por auto). Las ventanas son móviles hacia atrás desde
 * ahora ("Mes" son los últimos 30 días); el mes calendario está en Months.
 */
function Consumption({
  history,
  vehicles,
  children,
}: {
  history: HistoryEntry[];
  vehicles: Vehicle[];
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const tr = t.profile.trips;
  const f = useFormat();
  const periodsRef = useRef<HTMLDivElement>(null);
  const [period, setPeriod] = useState<ConsumptionPeriod>("30d");
  const [all, setAll] = useState(false);
  const q = useQuery({
    queryKey: ["consumption", period],
    queryFn: () => getConsumption(period),
    // Al cambiar de período quedan las cifras anteriores hasta que llegan las
    // nuevas, en vez de un salto a vacío y de vuelta.
    placeholderData: keepPreviousData,
  });

  // /history trae el resultado completo de los últimos 20: con eso esos
  // viajes dicen con cuánta batería llegaste. Los más viejos, solo con cuánta saliste.
  const full = new Map(history.map((h) => [h.id, h]));
  const trips = (q.data?.viajes ?? []).map((v) => full.get(v.id) ?? asHistoryEntry(v));
  const shown = all ? trips : trips.slice(0, HISTORY_PAGE);
  const tot = q.data?.totales;

  function choose(p: ConsumptionPeriod) {
    setPeriod(p);
    setAll(false);
  }

  /** Como cualquier grupo de radios: las flechas pasan de uno a otro. */
  function onPeriodKey(e: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const n = CONSUMPTION_PERIODS.length;
    const i = (CONSUMPTION_PERIODS.indexOf(period) + step + n) % n;
    choose(CONSUMPTION_PERIODS[i]!);
    (periodsRef.current?.children[i] as HTMLElement | undefined)?.focus();
  }

  return (
    <>
      <div
        ref={periodsRef}
        role="radiogroup"
        aria-label={tr.consumption}
        className={styles.periods}
        onKeyDown={onPeriodKey}
      >
        {CONSUMPTION_PERIODS.map((p) => (
          <button
            key={p}
            type="button"
            role="radio"
            aria-checked={period === p}
            tabIndex={period === p ? 0 : -1}
            className={styles.period}
            onClick={() => choose(p)}
          >
            {tr.periods[p]}
          </button>
        ))}
      </div>

      {q.isError ? (
        <LoadError title={tr.error} onRetry={() => void q.refetch()} />
      ) : !tot ? (
        <div role="status" aria-label={tr.loading} className={styles.loading}>
          <div className={`${ui.skeleton} ${styles.skeletonBig}`} />
        </div>
      ) : tot.viajes === 0 ? (
        <p className={styles.periodEmpty}>{tr.periodEmpty(tr.periodsLong[period])}</p>
      ) : (
        <div className={styles.summary} aria-busy={q.isPlaceholderData}>
          <p className={styles.spent}>
            {tr.spent}{" "}
            <strong>
              <small>$U</small>
              {f.n(Math.round(tot.costo_uyu))}
            </strong>
          </p>
          <dl className={styles.figures}>
            <div>
              <dt>{tr.traveled}</dt>
              <dd>
                {f.n(Math.round(tot.km))}
                <span className={ui.unitSmall}>km</span>
              </dd>
            </div>
            <div>
              <dt>{tr.energy}</dt>
              <dd>
                {f.n(tot.kwh, tot.kwh < 100 ? 1 : 0)}
                <span className={ui.unitSmall}>kWh</span>
              </dd>
            </div>
            <div>
              <dt>{tr.tripsLabel}</dt>
              <dd>{f.n(tot.viajes)}</dd>
            </div>
            <div>
              <dt>{tr.chargesLabel}</dt>
              <dd>{f.n(tot.recargas)}</dd>
            </div>
          </dl>
          <p className={styles.efficiency}>
            {tr.efficiency(
              orDash(tot.kwh_100km, (v) => f.n(v, 1)),
              orDash(tot.costo_uyu_km, (v) => f.n(v, 2))
            )}
          </p>
        </div>
      )}

      <div className={styles.columns}>
        {tot && trips.length > 0 && (
          <div className={styles.trips}>
            <h3 className={styles.heading}>{tr.tripsCount(tot.viajes)}</h3>
            <ul className={styles.list}>
              {shown.map((entry) => (
                <Trip
                  key={entry.id}
                  entry={entry}
                  vehicle={vehicles.find((v) => v.id === entry.vehicle_id)}
                />
              ))}
            </ul>
            {!all && trips.length > HISTORY_PAGE && (
              <button
                type="button"
                className={`${ui.textAction} ${styles.more}`}
                onClick={() => setAll(true)}
              >
                {tr.showMore}
              </button>
            )}
            {(all || trips.length <= HISTORY_PAGE) && q.data!.mas_viajes && (
              <p className={styles.moreNote}>{tr.moreTrips(trips.length)}</p>
            )}
          </div>
        )}
        <div className={styles.aside}>{children}</div>
      </div>
    </>
  );
}

/** Un viaje de la lista de consumo con la forma que espera Trip (sin `result`: no se sabe con cuánta batería llegó). */
function asHistoryEntry(v: ConsumptionTrip): HistoryEntry {
  return {
    id: v.id,
    created_at: v.created_at,
    vehicle_id: v.vehicle_id,
    origin_name: v.origin_name ?? undefined,
    destination_name: v.destination_name ?? undefined,
    arrived: v.arrived,
    start_battery_kwh: v.start_battery_kwh ?? undefined,
    distance_km: v.distance_km,
    energy_kwh: v.energy_kwh,
    trip_time_min: v.trip_time_min,
    costo_uyu_total: v.costo_uyu_total,
    recharge_count: v.recharge_count,
  };
}

function Trip({ entry, vehicle }: { entry: HistoryEntry; vehicle: Vehicle | undefined }) {
  const { t, lang } = useTranslation();
  const tr = t.profile.trips;
  const f = useFormat();

  const date = new Date(entry.created_at);
  const month = tr.monthsShort[date.getMonth()];
  const day = lang === "es" ? `${date.getDate()} ${month}` : `${month} ${date.getDate()}`;
  const time = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  const from = entry.origin_name || String(entry.origin_id ?? "");
  const to = entry.destination_name || String(entry.destination_id ?? "");
  const noRoute = entry.distance_km == null;

  const capacity = vehicle?.battery_capacity_kwh ?? null;
  const startPct =
    capacity && entry.start_battery_kwh != null
      ? Math.round((entry.start_battery_kwh / capacity) * 100)
      : null;
  const points =
    entry.result?.astar && capacity && entry.start_battery_kwh != null
      ? certaintyPointsFromRoute(entry.result.astar, entry.start_battery_kwh, capacity)
      : [];
  const endPct = points.length ? Math.round(points[points.length - 1]!.batteryPct) : null;

  const battery =
    startPct == null
      ? null
      : endPct == null
        ? tr.leftWith(startPct)
        : tr.leftAndArrived(startPct, endPct);
  const meta = [vehicle?.name, battery].filter(Boolean).join(", ");

  const minutes = entry.trip_time_min != null ? Math.round(entry.trip_time_min) : null;
  const hours = Math.floor((minutes ?? 0) / 60);

  return (
    <li className={styles.trip}>
      <time dateTime={entry.created_at} className={styles.date}>
        {day} <span>{time}</span>
      </time>
      <div>
        <h4 className={styles.places}>{tr.route(from, to)}</h4>
        {noRoute ? (
          <p className={styles.noRoute}>
            <strong>{tr.noRoute}.</strong> {tr.noRouteBody}
          </p>
        ) : (
          <p className={styles.tripFigures}>
            <span>{f.n(Math.round(entry.distance_km!))} km</span>{" "}
            {minutes != null && (
              <span>
                {hours > 0
                  ? `${hours} h ${String(minutes % 60).padStart(2, "0")}`
                  : `${minutes} min`}
              </span>
            )}{" "}
            {entry.costo_uyu_total != null && (
              <span>$U {f.n(Math.round(entry.costo_uyu_total))}</span>
            )}{" "}
            {entry.recharge_count > 0 ? (
              <span className={styles.charges}>{tr.stops(entry.recharge_count)}</span>
            ) : (
              <span className={styles.noCharges}>{tr.noStops}</span>
            )}
          </p>
        )}
        {meta && <p className={styles.battery}>{meta}</p>}
      </div>
      {/* Un link de verdad: /app busca el viaje por id (ver
          useReplayFromHistory), así se puede abrir en otra pestaña. */}
      {!noRoute && entry.id != null && (
        <Link
          to={`/app?viaje=${entry.id}`}
          className={`${ui.textAction} ${styles.view}`}
          aria-label={tr.viewMapLabel(from, to)}
        >
          <IconMap size={18} />
          <span>{tr.viewMap}</span>
        </Link>
      )}
    </li>
  );
}
