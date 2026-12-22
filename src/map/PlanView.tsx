import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "../i18n/LanguageProvider";
import { consumoTexto } from "../profile/numbers";
import { Switch } from "../shared/Switch";
import {
  calculateGateMissing,
  consumoViajeKwhKm,
  MAX_PARADAS_IDA_Y_VUELTA,
  maxParadas,
  useMapStore,
  vehicleAutonomyKm,
} from "./mapStore";
import { nextTripStep } from "./nextStep";
import { nombreCorto } from "./nombreCorto";
import {
  IconAlert,
  IconCar,
  IconCheck,
  IconChevronDown,
  IconClock,
  IconLocate,
  IconMode,
  IconPlus,
  IconSwap,
} from "./panelIcons";
import { RouteAutocompleteField } from "./RouteAutocompleteField";
import { useGeolocation } from "./useGeolocation";
import ui from "./panel.module.css";
import styles from "./PlanView.module.css";

/** Cuánto tiene que tardar "Calcular ruta" para avisar que está tardando. */
const SLOW_CALC_MS = 6000;

/** La barra de batería va de 5 en 5, y nunca llega a 0: con 0 no hay viaje. */
const BATTERY_STEP = 5;

/** Teclas que mueven la barra de batería: soltarlas vale como soltar el dedo. */
const TECLAS_BARRA = /^(Arrow|Home|End|Page)/;

/** ?agregar-vehiculo=1: el perfil lo lee al montar y abre solo el diálogo de alta (CarsSection.tsx). */
const AGREGAR_AUTO = "/profile?agregar-vehiculo=1";

/** Lo que dura el despliegue de un paso (PlanView.module.css .paso), más un cuadro. */
const DESPLIEGUE_MS = 270;

type Paso = 1 | 2 | 3;

interface PlanViewProps {
  calc: { calculate: () => void; isPending: boolean; startedAt: number; error: string | null };
  /** Aviso que viene del mapa (no se pudo centrar en tu ubicación, etc.). */
  mapNotice: { message: string; variant: "error" | "warn" } | null;
  /** Cargas que fallaron y no son las estaciones (esas se avisan en su pestaña). */
  loadFailed: string[];
  onRetryLoad: () => void;
}

/**
 * La pestaña "Viaje" antes de calcular. Se despliega en tres pasos a medida que
 * se completa: primero desde dónde, hasta dónde y con qué auto; después cómo se
 * quiere viajar; al final si hay dónde cargar al llegar. El botón del pie está
 * siempre: dice «Continuar» y termina en «Calcular ruta». Apagado también se
 * puede tocar, y ahí lleva a lo que falta y lo dice (ver nextStep.ts).
 */
export function PlanView({ calc, mapNotice, loadFailed, onRetryLoad }: PlanViewProps) {
  const { t, lang } = useTranslation();
  const ri = t.map.routeInput;
  const pp = t.map.panel.plan;

  const picking = useMapStore((s) => s.picking);
  const startPicking = useMapStore((s) => s.startPicking);
  const stopPicking = useMapStore((s) => s.stopPicking);
  const swapEnds = useMapStore((s) => s.swapEnds);
  const origin = useMapStore((s) => s.originNode);
  const destination = useMapStore((s) => s.destinationNode);
  const cargadorEnDestino = useMapStore((s) => s.cargadorEnDestino);
  const setCargadorEnDestino = useMapStore((s) => s.setCargadorEnDestino);
  const routeMode = useMapStore((s) => s.routeMode);
  const idaYVuelta = useMapStore((s) => s.idaYVuelta);
  const setIdaYVuelta = useMapStore((s) => s.setIdaYVuelta);
  const paradas = useMapStore((s) => s.paradas);
  const addParada = useMapStore((s) => s.addParada);
  const setRouteMode = useMapStore((s) => s.setRouteMode);
  const vehicles = useMapStore((s) => s.vehicles);
  const vehiclesLoaded = useMapStore((s) => s.vehiclesLoaded);
  const selectedVehicleId = useMapStore((s) => s.selectedVehicleId);
  const selectVehicle = useMapStore((s) => s.selectVehicle);
  const startBatteryPct = useMapStore((s) => s.startBatteryPct);
  const setStartBatteryPct = useMapStore((s) => s.setStartBatteryPct);
  const consumoViaje = useMapStore((s) => s.consumoViaje);
  const setConsumoViaje = useMapStore((s) => s.setConsumoViaje);
  // El campo de consumo arranca plegado: es para el que sabe que este viaje
  // gasta distinto. Abierto también si ya tiene algo (volver de "Editar").
  const [consumoAbierto, setConsumoAbierto] = useState(false);
  // Volver de "Editar" con todo contestado muestra los tres pasos de una.
  const [paso, setPaso] = useState<Paso>(() =>
    origin && destination && cargadorEnDestino != null ? 3 : 1
  );
  // El aviso de lo que falta, mientras siga faltando eso mismo.
  const [avisado, setAvisado] = useState<string | null>(null);
  const navigate = useNavigate();
  const modoRef = useRef<HTMLLegendElement>(null);
  const cargadorRef = useRef<HTMLLegendElement>(null);
  const cargadorSiRef = useRef<HTMLInputElement>(null);
  const autoRef = useRef<HTMLSelectElement & HTMLAnchorElement>(null);
  const geolocation = useGeolocation();

  // Calculado en cada render y no como selector del store: arma un array
  // nuevo cada vez (ver el comentario de calculateGateMissing en mapStore.ts).
  const gate = {
    vehiclesLoaded,
    hasSelectedVehicle: selectedVehicleId != null,
    origin,
    destination,
    chargerAnswered: cargadorEnDestino != null,
    paradasSinPunto: paradas.filter((p) => p.point == null).length,
  };
  const ready = calculateGateMissing(gate).length === 0;
  const step = nextTripStep(gate, t.map.nextStep);

  // "Está tardando": se enciende a los 6 s del cálculo EN CURSO. Se guarda el
  // startedAt del cálculo para el que venció el plazo, así un cálculo nuevo
  // arranca sin el aviso aunque el anterior lo haya tenido.
  const [slowFor, setSlowFor] = useState<number | null>(null);
  useEffect(() => {
    if (!calc.isPending) return;
    const id = window.setTimeout(() => setSlowFor(calc.startedAt), SLOW_CALC_MS);
    return () => window.clearTimeout(id);
  }, [calc.isPending, calc.startedAt]);
  const slow = calc.isPending && slowFor === calc.startedAt;

  const vehicle = vehicles.find((v) => v.id === selectedVehicleId) ?? null;
  const fmt = (n: number, decimals = 0) =>
    n.toLocaleString(lang === "es" ? "es-UY" : "en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  const pct = Math.max(0, Math.min(100, startBatteryPct || 0));
  const fullRangeKm = vehicle ? vehicleAutonomyKm(vehicle) : 0;
  const tc = pp.tripConsumption;
  const consumo = consumoViajeKwhKm(consumoViaje);
  const consumoInvalido = consumo != null && Number.isNaN(consumo);
  const consumoVisible = consumoAbierto || consumoViaje !== "";
  // La autonomía de "con esta batería" cambia con el consumo propio: es la
  // forma más directa de ver qué significa el número que se está tipeando.
  const tripRangeKm =
    vehicle && consumo != null && Number.isFinite(consumo)
      ? vehicle.battery_capacity_kwh / consumo
      : fullRangeKm;
  const carCons = vehicle ? consumoTexto(fmt, vehicle.consumption_kwh_per_km) : "";
  const level = pct >= 40 ? "high" : pct >= 20 ? "mid" : "low";
  // Todo lo del primer paso está puesto: se puede seguir.
  const basico = (step.done || step.waitingFor === "charger") && !consumoInvalido;
  // Sin un extremo los pasos que siguen no tienen sujeto («¿dónde cargar en…?»).
  const visible: Paso = origin && destination ? paso : 1;
  const completo = visible < 3 ? basico : ready && !consumoInvalido;
  const aviso = completo
    ? null
    : step.text === t.map.nextStep.samePoint || step.text === t.map.nextStep.fillStops
      ? step.text
      : avisado != null && avisado === step.text
        ? step.text
        : null;

  const togglePicking = (role: "origin" | "destination") =>
    picking === role ? stopPicking() : startPicking(role);

  /** Despliega el paso `n`. `conFoco` si vino del botón: el foco va a la pregunta nueva. */
  const abrir = (n: 2 | 3, conFoco = false) => {
    if (visible >= n || !basico) return;
    setPaso(n);
    window.setTimeout(() => {
      const titulo = (n === 2 ? modoRef : cargadorRef).current;
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      titulo?.parentElement?.scrollIntoView?.({
        behavior: reduce ? "auto" : "smooth",
        block: "nearest",
      });
      if (conFoco) titulo?.focus({ preventScroll: true });
    }, DESPLIEGUE_MS);
  };

  const irALoQueFalta = () => {
    const nx = t.map.nextStep;
    const campo = (id: string) => document.getElementById(`${id}-input`);
    if (step.text === nx.chooseOrigin) campo("origin")?.focus();
    else if (step.text === nx.chooseDestination || step.text === nx.samePoint)
      campo("destination")?.focus();
    else if (step.text === nx.fillStops)
      campo(`stop-${paradas.find((p) => p.point == null)?.key}`)?.focus();
    else if (step.text === nx.addVehicle) autoRef.current?.focus();
    else if (consumoInvalido) document.getElementById("trip-consumption")?.focus();
    else if (step.waitingFor === "charger") cargadorSiRef.current?.focus();
  };

  const seguir = () => {
    if (calc.isPending) return;
    if (!completo) {
      setAvisado(step.text);
      irALoQueFalta();
    } else if (visible === 1) abrir(2, true);
    else if (visible === 2) abrir(3, true);
    else calc.calculate();
  };

  const tope = paradas.length >= maxParadas(idaYVuelta);
  const vueltaApagada = !idaYVuelta && paradas.length > MAX_PARADAS_IDA_Y_VUELTA;
  const thumb = (Math.max(BATTERY_STEP, pct) - BATTERY_STEP) / (100 - BATTERY_STEP);

  return (
    <>
      <div className={ui.body}>
        <div className={styles.odCard}>
          <RouteAutocompleteField
            role="origin"
            placeholder={ri.originPlaceholder}
            isPicking={picking === "origin"}
            onPickTarget={() => togglePicking("origin")}
          />
          {paradas.map((p, i) => (
            <RouteAutocompleteField
              key={p.key}
              role="stop"
              slotKey={p.key}
              index={i}
              placeholder={t.map.routeAutocomplete.stopPlaceholder}
            />
          ))}
          <RouteAutocompleteField
            role="destination"
            placeholder={ri.destinationPlaceholder}
            isPicking={picking === "destination"}
            onPickTarget={() => togglePicking("destination")}
          />
          <button
            type="button"
            className={styles.swap}
            disabled={!origin && !destination}
            title={ri.swapPoints}
            onClick={() => swapEnds()}
          >
            <IconSwap />
            <span className="sr-only">{ri.swapPoints}</span>
          </button>
        </div>

        <div className={styles.acciones}>
          <button
            type="button"
            className={ui.linkAction}
            onClick={geolocation.useMyLocation}
            disabled={geolocation.busy}
          >
            <IconLocate />
            {geolocation.busy ? ri.locatingYou : ri.useMyLocation}
          </button>
          {(paradas.length > 0 || (origin && destination)) && (
            // Recién con origen y destino: antes «una parada» no está entre nada.
            <button
              type="button"
              className={ui.linkAction}
              disabled={tope}
              onClick={() => addParada()}
            >
              <IconPlus size={18} />
              {ri.stops.add}
            </button>
          )}
        </div>
        {tope && (
          <p className={ui.muted}>
            {idaYVuelta
              ? ri.stops.roundTripLimit(MAX_PARADAS_IDA_Y_VUELTA)
              : ri.stops.full(maxParadas(false))}
          </p>
        )}
        {geolocation.result && (
          <p
            role="status"
            className={[
              styles.locateResult,
              geolocation.result.kind === "ok" ? ui.textAccent : "",
              geolocation.result.kind === "warn" ? ui.textWarn : "",
              geolocation.result.kind === "error" ? ui.textDanger : "",
            ].join(" ")}
          >
            {geolocation.result.kind === "ok" && <IconCheck />}
            {geolocation.result.text}
          </p>
        )}
        {/* El aviso del mapa que no es un error es siempre «no pudimos centrarlo
            en tu ubicación». Con el origen puesto ya no le sirve a nadie. */}
        {mapNotice?.variant === "warn" && !geolocation.result && !origin && (
          <AvisoUbicacion corto={pp.noLocation} boton={pp.howToEnable} largo={mapNotice.message} />
        )}

        {calc.error && (
          // alert: el fallo llega como respuesta a "Calcular ruta". Sin anuncio,
          // la lectura es "no pasó nada".
          <div role="alert" className={ui.alertDanger}>
            <IconAlert />
            <p className={ui.alertText}>{calc.error}</p>
            <button type="button" className={ui.alertAction} onClick={calc.calculate}>
              {pp.retry}
            </button>
          </div>
        )}
        {mapNotice?.variant === "error" && (
          <p className={ui.alertDanger}>
            <IconAlert size={18} />
            <span className={ui.alertText}>{mapNotice.message}</span>
          </p>
        )}
        {/* Sin conexión (o el servidor arrancando) es un aviso, no un error de
            la persona: va en naranja, como se decidió en el rediseño. */}
        {loadFailed.length > 0 && (
          <div role="alert" className={ui.alertWarn}>
            <IconAlert />
            <p className={ui.alertText}>{t.map.page.loadFailed(loadFailed.join(", "))}</p>
            <button type="button" className={ui.alertActionWarn} onClick={onRetryLoad}>
              {pp.retry}
            </button>
          </div>
        )}

        <section className={styles.bloque} aria-label={pp.vehicle}>
          {!vehiclesLoaded ? (
            <p className={ui.muted}>{t.map.vehiclePanel.loadingVehicles}</p>
          ) : vehicles.length === 0 ? (
            <div className={styles.sinAuto}>
              <span className={styles.autoIcono}>
                <IconCar size={30} />
              </span>
              <div>
                <p className={styles.autoNombre}>{pp.noVehicleTitle}</p>
                <p className={ui.muted}>{pp.noVehicleBody}</p>
                <Link ref={autoRef} to={AGREGAR_AUTO} className={ui.linkAction}>
                  <IconPlus size={18} />
                  {t.map.vehiclePanel.addVehicle}
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* El <select> nativo va encima de la fila, transparente: se ve la
                  fila del diseño y se abre el selector del sistema, que en el
                  celular es mucho más cómodo que una lista propia. */}
              <div className={styles.auto}>
                <span className={styles.autoIcono}>
                  <IconCar size={30} />
                </span>
                <span className={styles.autoTexto}>
                  <span className={styles.autoNombre}>
                    {vehicle?.name ?? t.map.vehiclePanel.activeVehicle}
                  </span>
                  {vehicle && (
                    <span className={ui.muted}>{fmt(vehicle.battery_capacity_kwh, 1)} kWh</span>
                  )}
                </span>
                <span className={styles.autoCambiar} aria-hidden="true">
                  {pp.change}
                  <IconChevronDown />
                </span>
                <select
                  ref={autoRef}
                  className={styles.autoSelect}
                  aria-label={pp.changeVehicle}
                  value={selectedVehicleId ?? ""}
                  onChange={(e) => {
                    if (e.target.value === "agregar") void navigate(AGREGAR_AUTO);
                    else selectVehicle(e.target.value ? Number(e.target.value) : null);
                  }}
                >
                  {selectedVehicleId == null && (
                    <option value="">{t.map.vehiclePanel.activeVehicle}</option>
                  )}
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                  <option value="agregar">{t.map.vehiclePanel.addVehicle}…</option>
                </select>
              </div>

              {vehicle && (
                <>
                  <div className={[styles.bateria, styles[level]].join(" ")}>
                    <label className={styles.bateriaRotulo} htmlFor="start-battery">
                      {pp.batteryAtStart}
                    </label>
                    <p className={styles.nivel}>
                      <span className={styles.nivelNombre}>{pp.levels[level]}</span>
                      <output className={styles.nivelCifra} htmlFor="start-battery">
                        {fmt(pct)} %
                      </output>
                    </p>
                    <input
                      id="start-battery"
                      className={styles.barra}
                      type="range"
                      min={BATTERY_STEP}
                      max={100}
                      step={BATTERY_STEP}
                      value={pct}
                      aria-valuetext={`${fmt(pct)} %, ${pp.levels[level]}`}
                      style={{ "--lleno": thumb } as CSSProperties}
                      onChange={(e) => setStartBatteryPct(Number(e.target.value))}
                      onPointerUp={() => abrir(2)}
                      onKeyUp={(e) => {
                        if (TECLAS_BARRA.test(e.key)) abrir(2);
                      }}
                    />
                  </div>
                  <div className={styles.autonomia}>
                    <p className={ui.muted} aria-live="polite">
                      {consumoInvalido ? tc.check : pp.range(fmt((tripRangeKm * pct) / 100))}
                    </p>
                    {!consumoVisible && (
                      <button
                        type="button"
                        className={ui.linkAction}
                        onClick={() => setConsumoAbierto(true)}
                      >
                        {tc.open}
                      </button>
                    )}
                  </div>
                  {consumoVisible && (
                    <div className={styles.consumo}>
                      <div className={styles.consumoCabeza}>
                        <label className={styles.consumoRotulo} htmlFor="trip-consumption">
                          {tc.label}
                        </label>
                        <button
                          type="button"
                          className={ui.linkAction}
                          onClick={() => {
                            setConsumoViaje("");
                            setConsumoAbierto(false);
                          }}
                        >
                          {tc.useCars}
                        </button>
                      </div>
                      <span className={styles.consumoCampo}>
                        <input
                          id="trip-consumption"
                          type="text"
                          inputMode="decimal"
                          autoComplete="off"
                          // Aparece por un toque en «Cambiar consumo»: es para escribir ahí.
                          autoFocus={consumoAbierto}
                          placeholder={carCons}
                          value={consumoViaje}
                          aria-invalid={consumoInvalido || undefined}
                          aria-describedby="trip-consumption-help"
                          onChange={(e) => setConsumoViaje(e.target.value)}
                        />
                        <span>kWh/100 km</span>
                      </span>
                      <p
                        id="trip-consumption-help"
                        role="status"
                        className={[ui.muted, consumoInvalido ? ui.textDanger : ""].join(" ")}
                      >
                        {consumoInvalido ? tc.invalid : tc.help(carCons)}
                      </p>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </section>

        <PasoPlegado abierto={visible >= 2}>
          <fieldset className={styles.pregunta}>
            <legend ref={modoRef} tabIndex={-1} className={styles.titulo}>
              {ri.routeMode.legend}
            </legend>
            <div className={styles.modos}>
              {(["eficiente", "rapido", "economico"] as const).map((m) => (
                <label key={m} className={styles.modo}>
                  <input
                    type="radio"
                    name="trip-mode"
                    className={styles.radio}
                    checked={routeMode === m}
                    aria-labelledby={`mode-${m}-title`}
                    aria-describedby={`mode-${m}-help`}
                    onChange={() => setRouteMode(m)}
                    // click y no change: «Más eficiente» viene elegido, y tocarlo
                    // para confirmarlo también tiene que seguir de largo.
                    onClick={() => abrir(3)}
                  />
                  <IconMode mode={m} />
                  <span className={styles.modoTexto}>
                    <span id={`mode-${m}-title`} className={styles.modoNombre}>
                      {ri.routeMode[m]}
                    </span>
                    <span id={`mode-${m}-help`} className={styles.modoAyuda}>
                      {t.map.tripDashboard.tripMode[m]}
                    </span>
                  </span>
                  <span className={styles.modoMarca} aria-hidden="true" />
                </label>
              ))}
            </div>
          </fieldset>
        </PasoPlegado>

        <PasoPlegado abierto={visible >= 3}>
          <fieldset className={styles.pregunta}>
            <legend ref={cargadorRef} tabIndex={-1} className={styles.titulo}>
              {ri.chargerAtDestination.legend(nombreCorto(destination))}
            </legend>
            <div className={styles.siNo}>
              {([true, false] as const).map((v) => (
                <label key={String(v)} className={styles.opcion}>
                  <input
                    ref={v ? cargadorSiRef : undefined}
                    type="radio"
                    name="charger-at-destination"
                    className={styles.radio}
                    checked={cargadorEnDestino === v}
                    onChange={() => setCargadorEnDestino(v)}
                  />
                  {v ? ri.chargerAtDestination.yes : ri.chargerAtDestination.no}
                </label>
              ))}
            </div>
            <p role="status" className={ui.muted}>
              {cargadorEnDestino === false ? pp.chargeHelp.no : null}
            </p>
          </fieldset>
          <Switch
            className={styles.vuelta}
            checked={idaYVuelta}
            onChange={setIdaYVuelta}
            disabled={vueltaApagada}
            label={ri.roundTrip.roundTrip}
            help={
              vueltaApagada
                ? ri.stops.tooManyForRoundTrip(MAX_PARADAS_IDA_Y_VUELTA)
                : idaYVuelta
                  ? ri.roundTrip.help
                  : undefined
            }
          />
        </PasoPlegado>
      </div>

      <div className={ui.foot}>
        {(slow || calc.isPending || aviso) && (
          <p role="status" className={[styles.nota, slow ? ui.textWarn : ""].join(" ")}>
            {slow && <IconClock />}
            {slow ? pp.calculatingSlow : calc.isPending ? pp.calculatingNote : aviso}
          </p>
        )}
        <button
          type="button"
          className={ui.btnPrimary}
          disabled={calc.isPending}
          // aria-disabled y no disabled: tocarlo antes de tiempo dice qué falta.
          aria-disabled={!completo || undefined}
          aria-busy={calc.isPending}
          onClick={seguir}
        >
          {calc.isPending && <span className={ui.spinner} aria-hidden="true" />}
          {calc.isPending ? pp.calculating : visible < 3 ? pp.continue : t.map.page.calculateRoute}
        </button>
      </div>
    </>
  );
}

/** Un paso que se despliega. Cerrado no existe para el teclado ni para el lector de pantalla. */
function PasoPlegado({ abierto, children }: { abierto: boolean; children: ReactNode }) {
  return (
    <div
      className={[styles.paso, abierto ? styles.pasoAbierto : ""].join(" ")}
      inert={!abierto}
      aria-hidden={!abierto || undefined}
    >
      <div>{children}</div>
    </div>
  );
}

function AvisoUbicacion({ corto, boton, largo }: { corto: string; boton: string; largo: string }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <p role="status" className={styles.avisoUbicacion}>
      {abierto ? (
        largo
      ) : (
        <>
          <span>{corto}</span>
          <button type="button" onClick={() => setAbierto(true)}>
            {boton}
          </button>
        </>
      )}
    </p>
  );
}
