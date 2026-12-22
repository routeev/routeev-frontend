import { useMutation, useQuery } from "@tanstack/react-query";
import { lazy, Suspense, useMemo, useState, type CSSProperties, type FormEvent } from "react";
import { ApiError } from "../api/client";
import {
  showroomDestinos,
  showroomSimulate,
  type Destino,
  type ShowroomModel,
} from "../api/showroom";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconRetry, IconSwap } from "../map/panelIcons";
import { Switch } from "../shared/Switch";
import type { CatalogLine } from "./catalog";
import { useFormat } from "./format";
import { SimulationResult } from "./SimulationResult";
import { cargarSimulationMap } from "./simulationMapLoader";
import { armarTramos } from "./simulationTimeline";
import { SimulatorMap } from "./SimulatorMap";
import { IconInfo, IconXCircle } from "./showroomIcons";
import styles from "./TripSimulator.module.css";
import ui from "./ui.module.css";

// Ver simulationMapLoader.ts: el mapa (leaflet + maplibre) baja recién acá, no
// con la página del showroom. "Calcular viaje" arranca esa descarga en paralelo
// al cálculo del servidor.
const SimulationMap = lazy(() => cargarSimulationMap().then((m) => ({ default: m.SimulationMap })));

const BATTERY_MIN = 10;
const BATTERY_MAX = 100;
const BATTERY_STEP = 5;

interface Run {
  modelId: string;
  origin: string;
  destination: string;
  battery: number;
  roundTrip: boolean;
}

function sameRun(a: Run, b: Run) {
  return (
    a.modelId === b.modelId &&
    a.origin === b.origin &&
    a.destination === b.destination &&
    a.battery === b.battery &&
    a.roundTrip === b.roundTrip
  );
}

function cityLabel(d: Destino) {
  return d.nombre === d.departamento ? d.nombre : `${d.nombre} (${d.departamento})`;
}

interface TripSimulatorProps {
  line: CatalogLine;
  model: ShowroomModel;
}

/**
 * "¿Llegás con este auto?". No se simula al cambiar un dato: el servidor deja
 * 10 por hora, así que se calcula solo con el botón. Si después de un
 * resultado se cambia algo, el botón pasa a "Volver a calcular" y el
 * resultado avisa que es del cálculo anterior.
 */
export function TripSimulator({ line, model }: TripSimulatorProps) {
  const { t } = useTranslation();
  const tf = t.showroom.simulationForm;
  const tr = t.showroom.simulationResult;
  const f = useFormat();

  // staleTime: Infinity -- las ciudades no cambian mientras dura la visita.
  const destinos = useQuery({
    queryKey: ["showroomDestinos"],
    queryFn: showroomDestinos,
    staleTime: Infinity,
  });
  const cities = destinos.data ?? [];

  // null = sin elegir todavía: se usa el default, que depende de la lista.
  const [originPick, setOriginPick] = useState<string | null>(null);
  const [destinationPick, setDestinationPick] = useState<string | null>(null);
  const [battery, setBattery] = useState(BATTERY_MAX);
  const [roundTrip, setRoundTrip] = useState(false);
  const [sameCity, setSameCity] = useState(false);

  // Montevideo primero; un destino lejos por defecto -- el caso interesante es
  // el que obliga a parar a cargar.
  const defaultDestination =
    cities.find((d) => d.nombre === "Rivera") ??
    cities.find((d) => d.nombre === "Punta del Este") ??
    cities.at(-1);
  const origin = originPick ?? cities[0]?.id ?? "";
  const destination = destinationPick ?? defaultDestination?.id ?? "";
  const current: Run = { modelId: model.id, origin, destination, battery, roundTrip };

  const simulate = useMutation({
    mutationFn: (run: Run) =>
      showroomSimulate({
        origin_id: run.origin,
        destination_id: run.destination,
        model_ids: [run.modelId],
        bateria_inicial_pct: run.battery,
        ida_y_vuelta: run.roundTrip,
      }),
  });

  function calculate(e?: FormEvent) {
    e?.preventDefault();
    if (simulate.isPending || !origin || !destination) return;
    if (origin === destination) {
      setSameCity(true);
      return;
    }
    setSameCity(false);
    // El mapa baja mientras el servidor calcula (de 1 a 3 s): su descarga no
    // se suma a la espera. El catch evita una promesa rechazada sin dueño si
    // el chunk no llega; React.lazy lo vuelve a intentar cuando lo necesite.
    void cargarSimulationMap().catch(() => undefined);
    simulate.mutate(current);
  }

  const lastRun = simulate.variables;
  const result = simulate.isSuccess ? simulate.data.resultados[0] : undefined;
  const tramos = useMemo(() => (result?.llega ? armarTramos(result) : []), [result]);
  const hasRoute = tramos.length > 0 && tramos.every((tramo) => tramo.coords.length > 1);
  const simulatedKwh =
    line.versions.find((v) => v.id === lastRun?.modelId)?.bateria_kwh ?? model.bateria_kwh;
  const stale = Boolean(result && lastRun && !sameRun(lastRun, current));
  const cityOf = (id: string | undefined) => cities.find((d) => d.id === id);
  const rateLimited = simulate.error instanceof ApiError && simulate.error.status === 429;

  return (
    <>
      <div className={styles.grid}>
        <form className={styles.form} onSubmit={calculate} noValidate>
          <div className={styles.trip}>
            <CitySelect
              id="sim-from"
              label={tf.from}
              dot={styles.origin}
              cities={cities}
              value={origin}
              onChange={setOriginPick}
            />
            <CitySelect
              id="sim-to"
              label={tf.to}
              dot={styles.destination}
              cities={cities}
              value={destination}
              onChange={setDestinationPick}
            />
            <button
              type="button"
              aria-label={tf.swap}
              disabled={!cities.length}
              onClick={() => {
                setOriginPick(destination);
                setDestinationPick(origin);
              }}
            >
              <IconSwap size={20} />
            </button>
          </div>
          {destinos.isError && (
            <p role="alert" className={styles.fieldError}>
              {tf.citiesError}
              <button type="button" onClick={() => void destinos.refetch()}>
                <IconRetry size={16} />
                {tr.retry}
              </button>
            </p>
          )}

          <div className={styles.battery}>
            <p>
              <label htmlFor="sim-battery">{tf.battery}</label>
              <output htmlFor="sim-battery">
                <small>≈ {f.n(Math.round((model.autonomia_aprox_km * battery) / 100))} km</small>{" "}
                {battery} %
              </output>
            </p>
            <input
              id="sim-battery"
              type="range"
              min={BATTERY_MIN}
              max={BATTERY_MAX}
              step={BATTERY_STEP}
              value={battery}
              aria-valuetext={`${battery} %`}
              style={
                {
                  "--filled": `${((battery - BATTERY_MIN) / (BATTERY_MAX - BATTERY_MIN)) * 100}%`,
                } as CSSProperties
              }
              onChange={(e) => setBattery(Number(e.target.value))}
            />
          </div>

          <Switch
            checked={roundTrip}
            onChange={setRoundTrip}
            label={tf.roundTrip}
            className={ui.switch}
          />

          <div className={styles.submit}>
            <button
              type="submit"
              className={ui.btnPrimary}
              disabled={simulate.isPending || !cities.length}
              aria-busy={simulate.isPending}
            >
              {simulate.isPending && (
                <span className={[ui.spinner, ui.spinnerOnAccent].join(" ")} />
              )}
              {simulate.isPending ? tf.calculating : result ? tf.recalculate : tf.calculate}
            </button>
            {sameCity && (
              <p role="alert" className={styles.fieldError}>
                {tf.sameCity}
              </p>
            )}
            <small>{tf.limit}</small>
          </div>
        </form>

        <div className={styles.map}>
          {result && lastRun && hasRoute ? (
            <figure
              aria-label={tr.mapAria(
                cityOf(lastRun.origin)?.nombre ?? "",
                cityOf(lastRun.destination)?.nombre ?? "",
                result.paradas.length
              )}
            >
              <Suspense fallback={<div className={styles.mapLoading} aria-hidden="true" />}>
                <SimulationMap
                  // Cada cálculo monta su propio mapa: encuadre y animación arrancan de cero.
                  key={simulate.submittedAt}
                  tramosInfo={tramos}
                  capacidadKwh={simulatedKwh}
                  bateriaInicialPct={lastRun.battery}
                  tiempoTotalMin={result.tiempo_total_min}
                />
              </Suspense>
            </figure>
          ) : (
            <SimulatorMap from={cityOf(origin)} to={cityOf(destination)} />
          )}

          {simulate.isPending && (
            <div role="status" className={styles.notice}>
              <span className={ui.spinner} />
              <p>
                <b>{tr.calculatingTitle}</b>
                {tr.calculatingBody}
              </p>
            </div>
          )}

          {simulate.isError && (
            <div role="alert" className={[styles.notice, styles.error].join(" ")}>
              <IconXCircle />
              <p>
                <b>{tr.errorTitle}</b>
                {rateLimited ? tr.rateLimited : tr.errorBody}
              </p>
              {!rateLimited && (
                <button type="button" onClick={() => calculate()}>
                  <IconRetry size={16} />
                  {tr.retry}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div aria-live="polite">
        {result && lastRun && (
          <div className={styles.result}>
            {stale && (
              <p className={styles.stale}>
                <IconInfo />
                {tr.stale}
              </p>
            )}
            <SimulationResult
              result={result}
              tramos={tramos}
              startBattery={lastRun.battery}
              from={cityOf(lastRun.origin)?.nombre ?? ""}
              to={cityOf(lastRun.destination)?.nombre ?? ""}
            />
          </div>
        )}
      </div>
    </>
  );
}

interface CitySelectProps {
  id: string;
  label: string;
  dot: string | undefined;
  cities: Destino[];
  value: string;
  onChange: (id: string) => void;
}

function CitySelect({ id, label, dot, cities, value, onChange }: CitySelectProps) {
  return (
    <div className={styles.city}>
      <span className={dot} aria-hidden="true" />
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        disabled={!cities.length}
        onChange={(e) => onChange(e.target.value)}
      >
        {cities.map((d) => (
          <option key={d.id} value={d.id}>
            {cityLabel(d)}
          </option>
        ))}
      </select>
    </div>
  );
}
