import { useEffect, useState } from "react";
import type { Clima } from "../api/route";
import { useTranslation } from "../i18n/LanguageProvider";
import { consumoTexto } from "../profile/numbers";
import { arrivalTone } from "../shared/arrivalTone";
import { Switch } from "../shared/Switch";
import { formatDiaMes, formatDuration, formatMoneda, formatUyu } from "../shared/format";
import { AUTO_LOCATE_ZOOM } from "./mapConstants";
import { ComoLlegar } from "./ComoLlegar";
import { NavegarRutaCompleta } from "./NavegarRutaCompleta";
import {
  useMapStore,
  selectedVehicle,
  batteryPctToKwh,
  vehicleForResult,
  tramoActivo,
} from "./mapStore";
import { etiquetaDeTramo, totalParaRotular } from "./viaje";
import { nombreCorto } from "./nombreCorto";
import {
  IconAlert,
  IconBlocked,
  IconBolt,
  IconChevronDown,
  IconClose,
  IconMode,
  IconNavigate,
  IconRoundTrip,
  IconWind,
} from "./panelIcons";
import { horaDeLlegada, llegadasAParadas } from "./llegadas";
import { radaresEnRuta, verEnElMapa } from "./radares";
import { TripStop } from "./TripStop";
import { getRadarVibrationEnabled, setRadarVibrationEnabled } from "./radarAlertPrefs";
import { findStationDetail, hayPeajeSinMonto, summarizeTrip } from "./tripStats";
import type { LiveTripUi } from "./useLiveTrip";
import { useStationStatus } from "./useStationStatus";
import ui from "./panel.module.css";
import styles from "./TripDashboard.module.css";

/** «a, b y c», para los desgloses en una sola línea. */
function enumerar(partes: string[], y: string): string {
  return partes.length < 2
    ? (partes[0] ?? "")
    : `${partes.slice(0, -1).join(", ")} ${y} ${partes[partes.length - 1]}`;
}

interface TripDashboardProps {
  liveTrip: { ui: LiveTripUi; start: () => void; cancel: () => void };
}

/**
 * La pestaña "Viaje" con una ruta calculada: lo que la persona viene a
 * preguntar ("¿llego, con cuánto?") primero y en grande, después tiempo y
 * costo, el clima y el recorrido con sus paradas. Los datos que se miran de a
 * ratos (distancia, radares) van plegados. Iniciar o cancelar viven en el pie.
 */
export function TripDashboard({ liveTrip }: TripDashboardProps) {
  const { t, lang } = useTranslation();
  const td = t.map.tripDashboard;
  const pt = t.map.panel.trip;
  const result = useMapStore((s) => s.lastResult);
  const replaySuffix = useMapStore((s) => s.replaySuffix);
  const stations = useMapStore((s) => s.stations);
  const startBatteryPct = useMapStore((s) => s.startBatteryPct);
  const clearResult = useMapStore((s) => s.clearResult);
  const selectStation = useMapStore((s) => s.selectStation);
  const leafletMap = useMapStore((s) => s.leafletMap);
  const tramos = useMapStore((s) => s.tramos);
  const resumenViaje = useMapStore((s) => s.resumenViaje);
  const idaYVueltaViaje = useMapStore((s) => s.idaYVuelta);
  const selectTramo = useMapStore((s) => s.selectTramo);
  const autoElegido = useMapStore(selectedVehicle);
  // Lazy init: lee localStorage una sola vez al montar, no en cada render.
  const [radarVibrationEnabled, setRadarVibrationEnabledState] = useState(getRadarVibrationEnabled);

  // Las horas de llegada cuentan desde ahora: con el panel abierto un rato, se corren.
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setAhora(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  // Antes del return temprano: los hooks van siempre en el mismo orden.
  const { datos: estadoEnVivo, estadoDe } = useStationStatus();

  if (!result) return null;

  const live = liveTrip.ui;
  const primary = result.astar.found ? result.astar : (result.dijkstra ?? result.astar);
  // Con el consumo del cálculo, no el de la ficha: ver vehicleForResult.
  const vehicle = vehicleForResult(autoElegido, result);
  const startBatteryKwh = vehicle ? batteryPctToKwh(vehicle, startBatteryPct) : 0;
  const summary = summarizeTrip(vehicle, startBatteryKwh, primary);
  const locale = lang === "es" ? "es-UY" : "en-US";
  const num = (n: number, decimals = 0) =>
    n.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  // Batería al llegar: la del backend cuando viene (ya cuenta la reserva
  // pedida); si no, la estimada acá. Los replays del historial no la traen.
  const bateria = result.bateria ?? null;
  const arrivalPct = bateria?.llegada_pct ?? summary?.arrivalPct ?? null;
  const tone = arrivalPct != null ? arrivalTone(arrivalPct) : null;
  const toneText = { ok: ui.textAccent, low: ui.textWarn, crit: ui.textDanger };

  // Las notas del backend sobre el margen no se pierden: van debajo del
  // consejo. "No hay plan que respete el margen" y la reserva por no tener
  // dónde cargar cambian lo que significa el número de arriba.
  const marginFallbackText =
    bateria && !bateria.margen_alcanzado && bateria.llegada_pct !== null
      ? td.margin.noPlanFallback
      : "";
  const reserva = bateria?.reserva ?? null;
  // `reserva` es la que se PIDIÓ, no la que se logró: el backend reintenta con
  // 0 cuando con esa reserva no existe ningún plan (ver margen_alcanzado). Sin
  // este chequeo se prometía una reserva que la ruta devuelta no cumple.
  const reservaAplicada =
    reserva?.motivo === "cargador_destino" && bateria?.margen_alcanzado === true;
  const reservaText = reservaAplicada
    ? td.margin.reserveApplied(reserva!.pct.toFixed(0))
    : reserva?.motivo === "cargador_destino"
      ? td.margin.reserveNotEnough
      : "";
  const marginNotes = `${marginFallbackText}${reservaText}`.trim();

  // El cargador del destino: sólo viene cuando se pidió la ruta declarando que
  // allá no hay dónde enchufar. Contesta la pregunta que sigue a "¿llego?".
  const cargador = result.cargador_destino ?? null;

  // Desglose del costo. costo_uyu_recargas presente significa que
  // costo_uyu_energia es SOLO lo cargado en casa y las recargas en ruta van
  // cotizadas aparte, con el tarifario de cada operador.
  const bd = primary.breakdown;
  const sinTarifa = bd.recargas_sin_tarifa ?? 0;
  const cp = pt.costParts;
  const conMonto = (n: number) => Math.round(n) > 0;
  const costLine = enumerar(
    [
      conMonto(bd.costo_uyu_energia) &&
        (bd.costo_uyu_recargas != null ? cp.home : cp.energy)(formatUyu(bd.costo_uyu_energia)),
      conMonto(bd.costo_uyu_recargas ?? 0) && cp.recharges(formatUyu(bd.costo_uyu_recargas!)),
      conMonto(bd.peaje_uyu) &&
        cp.tolls(formatUyu(bd.peaje_uyu), Math.max(1, summary?.tollCount ?? 1)),
      hayPeajeSinMonto(bd) && (bd.peaje_uyu > 0 ? cp.tollsPartial : cp.tollsUnknown),
    ].filter((p): p is string => typeof p === "string"),
    pt.and
  );
  const timeLine = summary
    ? enumerar(
        [
          { texto: pt.timeParts.driving, min: summary.drivingMin },
          { texto: pt.timeParts.traffic, min: summary.trafficMin },
          { texto: pt.timeParts.charging, min: summary.chargingMin },
        ]
          .filter((p) => Math.round(p.min) > 0)
          .map((p) => p.texto(formatDuration(p.min))),
        pt.and
      )
    : "";
  const radares = result.astar.found ? radaresEnRuta(primary) : [];

  const progressPct = live.totalKm > 0 ? Math.min(100, (live.distanceKm / live.totalKm) * 100) : 0;
  const liveBatteryPct = Math.max(
    0,
    Math.min(100, (live.batteryKwh / Math.max(0.001, live.capacityKwh)) * 100)
  );
  const radarText = live.radarAlert
    ? live.radarAlert.maxspeedKmh != null
      ? td.live.radarAlertWithSpeed(live.radarAlert.nombre, live.radarAlert.maxspeedKmh)
      : td.live.radarAlert(live.radarAlert.nombre)
    : null;
  const canStart = result.astar.found && vehicle != null;

  function cancelPlan() {
    const state = useMapStore.getState();
    // resetTripPlanning y no clearResult: "Cancelar" es empezar de cero. Con
    // la cámara de vuelta en la ubicación real, que es lo que de verdad se
    // siente como arrancar de nuevo.
    state.resetTripPlanning();
    if (state.myPosition) state.leafletMap?.setView(state.myPosition, AUTO_LOCATE_ZOOM);
  }

  // Un viaje de varios tramos (hoy, ida y vuelta): se mira y se inicia de a uno. Los tramos
  // valen mientras lastResult sea uno de ellos (ver tramoActivo).
  const tramoMirado = tramoActivo(tramos, result);

  // Navegar la ruta completa: de la primera a la última coordenada del recorrido, pasando por las
  // paradas de carga. Solo si TODAS las paradas traen su ubicación (un replay del historial anterior
  // a la v2 no la trae): con una de menos, el recorrido que se abriría no sería el del plan.
  const coordsRuta = primary.route_coords;
  const paradasNav = primary.recharges.flatMap((r) =>
    r.lat != null && r.lon != null ? [{ lat: r.lat, lon: r.lon }] : []
  );
  const rutaParaNavegar =
    result.astar.found && coordsRuta.length >= 2 && paradasNav.length === primary.recharges.length
      ? {
          origen: { lat: coordsRuta[0]![0], lon: coordsRuta[0]![1] },
          paradas: paradasNav,
          destino: {
            lat: coordsRuta[coordsRuta.length - 1]![0],
            lon: coordsRuta[coordsRuta.length - 1]![1],
          },
        }
      : null;
  const tl = td.legs;
  // La vuelta sale con la batería con la que llegó el tramo anterior, no con la
  // que se puso al planificar. Sin ese dato no se dice nada.
  const salidaPct =
    tramoMirado > 0
      ? (tramos?.[tramoMirado - 1]?.result.bateria?.llegada_pct ?? null)
      : startBatteryPct;
  const llegadas =
    vehicle && salidaPct != null
      ? llegadasAParadas(primary, batteryPctToKwh(vehicle, salidaPct), vehicle.battery_capacity_kwh)
      : null;
  // Las horas suponen salir ahora. En marcha ya no es cierto, y la vuelta sale
  // cuando la persona quiera: ahí se dice solo la batería.
  const salida = !live.active && tramoMirado <= 0 ? ahora : null;
  const aLas = (minutos: number) =>
    salida ? pt.atTime(horaDeLlegada(salida, minutos, locale)) : "";
  const origenCorto = nombreCorto(result.origin) ?? result.origin.name;
  const destinoCorto = nombreCorto(result.destination) ?? result.destination.name;
  // Con el viaje unido, lo que se elige es la ida o la vuelta; sin él (una API anterior), cada tramo.
  const tramoLabel = (i: number) => {
    const e = etiquetaDeTramo(
      i,
      totalParaRotular(tramos?.length ?? 0, idaYVueltaViaje, resumenViaje?.tramos_pedidos),
      idaYVueltaViaje
    );
    if (e.tipo === "ida") return e.n == null ? tl.out : tl.outN(e.n);
    if (e.tipo === "vuelta") return e.n == null ? tl.back : tl.backN(e.n);
    return tl.leg(e.n ?? i + 1);
  };

  return (
    <>
      <div className={ui.body}>
        {tramos &&
          tramoMirado >= 0 &&
          (tramos.length > 1 || (resumenViaje != null && !resumenViaje.completo)) && (
            <div className={styles.legs}>
              {/* Un viaje con paradas es UNO: sin ida y vuelta no hay nada que elegir. */}
              {tramos.length > 1 && (
                <div role="radiogroup" aria-label={tl.label} className={ui.segmented}>
                  {tramos.map((tramo, i) => (
                    <button
                      key={tramo.payload?.plan_id ?? i}
                      type="button"
                      role="radio"
                      aria-checked={i === tramoMirado}
                      className={ui.segOption}
                      // Con el viaje en marcha no se cambia de tramo: se termina el que está.
                      disabled={live.active}
                      onClick={() => selectTramo(i)}
                    >
                      {tramoLabel(i)}
                    </button>
                  ))}
                </div>
              )}
              {resumenViaje && (
                <p className={ui.muted}>
                  {resumenViaje.completo
                    ? (idaYVueltaViaje && tramos.length === 2 ? tl.summary : tl.summaryStops)(
                        formatDuration(resumenViaje.tiempo_total_min),
                        tl.recharges(resumenViaje.recargas),
                        formatUyu(resumenViaje.costo_uyu_total)
                      )
                    : tl.incomplete}
                </p>
              )}
              {tramos.length > 1 && <p className={ui.muted}>{tl.hint}</p>}
            </div>
          )}
        <div className={styles.header}>
          <h2 className={styles.route}>{pt.title(origenCorto, destinoCorto)}</h2>
          {!live.active && (
            <button
              type="button"
              className={[ui.linkAction, styles.edit].join(" ")}
              onClick={clearResult}
            >
              {pt.edit}
            </button>
          )}
        </div>
        {replaySuffix && <p className={ui.muted}>{replaySuffix}</p>}
        {summary && result.modo && (
          <p className={styles.mode}>
            <span className={styles.modeName}>
              <IconMode mode={result.modo} size={20} />
              <span className="sr-only">{td.tripMode.label}: </span>
              <span>{t.map.routeInput.routeMode[result.modo]}</span>
            </span>
            {idaYVueltaViaje && tramoMirado >= 0 && (
              <span className={styles.modeName}>
                <IconRoundTrip />
                <span className={styles.roundTrip}>{t.map.routeInput.roundTrip.roundTrip}</span>
              </span>
            )}
          </p>
        )}

        {/* El viaje terminó pero no se pudo guardar: es dato real de un
            recorrido que ya ocurrió y no se puede volver a producir. */}
        {live.saveError && (
          <p role="alert" className={ui.alertDanger}>
            <IconAlert />
            <span className={ui.alertText}>{live.saveError}</span>
          </p>
        )}

        {!summary ? (
          <div role="alert" className={styles.noRoute}>
            <p className={styles.noRouteTitle}>
              <IconBlocked />
              {pt.noRouteTitle}
            </p>
            <p className={styles.noRouteBody}>{pt.noRouteBody(Math.round(startBatteryPct))}</p>
            <ul className={styles.noRouteTips}>
              {pt.noRouteTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
              {result.conector === "gbt" && <li>{pt.noRouteGbt}</li>}
              {result.cable_tipo2 === false && <li>{pt.noRouteNoCable}</li>}
            </ul>
            <button
              type="button"
              className={[ui.btnOutline, ui.btnStrong, styles.noRouteBtn].join(" ")}
              onClick={clearResult}
            >
              {pt.editTrip}
            </button>
          </div>
        ) : (
          <>
            {(live.active || live.finished) && (
              <section className={styles.live} aria-label={pt.live}>
                <div className={styles.liveHead}>
                  <span className={styles.liveTitle}>
                    <span className={styles.liveDot} aria-hidden="true" />
                    {live.active ? pt.live : live.statusText || pt.live}
                  </span>
                  <span className={styles.livePct}>{num(progressPct)} %</span>
                </div>
                <div className={styles.liveBar}>
                  <div
                    className={[
                      styles.liveFill,
                      live.statusKind === "charging" ? styles.liveFillCharging : "",
                    ].join(" ")}
                    style={{ transform: `scaleX(${progressPct / 100})` }}
                  />
                </div>
                <div className={styles.liveGrid}>
                  <div className={ui.metric}>
                    <span className={styles.liveValue}>
                      {num(live.distanceKm, 1)}
                      <span className={ui.unit}>{pt.of(num(live.totalKm, 1))}</span>
                    </span>
                    <span className={ui.metricLabel}>{pt.traveled}</span>
                  </div>
                  <div className={ui.metric}>
                    <span className={styles.liveValue}>
                      {num(liveBatteryPct)}
                      <span className={ui.unit}>%</span>
                    </span>
                    <span className={ui.metricLabel}>{pt.battery}</span>
                  </div>
                  <div className={ui.metric}>
                    <span className={styles.liveValue}>{formatDuration(live.elapsedMin)}</span>
                    <span className={ui.metricLabel}>{pt.elapsed}</span>
                  </div>
                  <div className={ui.metric}>
                    <span className={styles.liveValue}>
                      {live.speedKmh != null ? Math.round(live.speedKmh) : "—"}
                      <span className={ui.unit}>km/h</span>
                    </span>
                    <span className={ui.metricLabel}>{pt.speed}</span>
                  </div>
                </div>
                {live.active && live.statusText && (
                  <p className={styles.liveStatus} data-kind={live.statusKind}>
                    {live.statusText}
                  </p>
                )}
                {/* Pide atención inmediata: alert, para que un lector de
                    pantalla lo anuncie apenas aparece. */}
                {radarText && (
                  <p role="alert" className={ui.alertWarn}>
                    <IconAlert size={20} />
                    {radarText}
                  </p>
                )}
                {live.advisory && (
                  <p
                    className={[
                      styles.advice,
                      live.advisory.kind === "ok" ? styles.adviceOk : "",
                      live.advisory.kind === "tight" || live.advisory.kind === "warn"
                        ? styles.adviceLow
                        : "",
                      live.advisory.kind === "danger" ? styles.adviceCrit : "",
                    ].join(" ")}
                  >
                    {live.advisory.text}
                  </p>
                )}
                {/* TEMP DEBUG, revertir junto con gpsAccuracyM/gpsGapMs en
                    useLiveTrip.ts: diagnóstico para el próximo viaje real. */}
                {live.active && (
                  <p className={ui.muted}>
                    {td.live.gpsDebug(
                      live.gpsAccuracyM != null ? String(Math.round(live.gpsAccuracyM)) : "?",
                      live.gpsGapMs != null ? (live.gpsGapMs / 1000).toFixed(1) : "?"
                    )}
                  </p>
                )}
              </section>
            )}

            <div className={styles.arrive}>
              <p className={styles.label}>{pt.arriveWith}</p>
              <p className={[styles.arriveValue, tone ? toneText[tone] : ""].join(" ")}>
                {arrivalPct != null ? num(arrivalPct) : num(summary.arrivalKwh, 1)}
                <span className={styles.arriveUnit}>{arrivalPct != null ? "%" : "kWh"}</span>
              </p>
              {arrivalPct != null && tone && (
                <div className={styles.arriveBar} data-tone={tone} aria-hidden="true">
                  <span
                    style={{ transform: `scaleX(${Math.max(0, Math.min(100, arrivalPct)) / 100})` }}
                  />
                </div>
              )}
              {tone && <p className={styles.arriveAdvice}>{pt.advice[tone]}</p>}
              {marginNotes && <p className={ui.muted}>{marginNotes}</p>}
            </div>

            <dl className={styles.two}>
              <div>
                <dt>{pt.time}</dt>
                <dd className={styles.twoValue}>{formatDuration(summary.timeMin)}</dd>
                <dd className={ui.muted}>{timeLine}</dd>
              </div>
              <div>
                <dt>{pt.cost}</dt>
                <dd className={styles.twoValue}>≈ {formatUyu(summary.costUyu)}</dd>
                <dd className={ui.muted}>{costLine}</dd>
                {sinTarifa > 0 && <dd className={ui.textWarn}>{pt.withoutTariff(sinTarifa)}</dd>}
              </div>
            </dl>
            {/* Viaje a Argentina o Brasil: el total en la moneda de allá. Ausente
                (undefined) en un viaje de Uruguay; null si no hay cotización. */}
            {bd.costo_otra_moneda !== undefined && (
              <div className={styles.otherCurrency}>
                <dl className={styles.rows}>
                  <div>
                    <dt>
                      {bd.costo_otra_moneda
                        ? (pt.otherCurrency[bd.costo_otra_moneda.moneda] ??
                          bd.costo_otra_moneda.moneda)
                        : pt.otherCurrencyNoData}
                    </dt>
                    <dd>
                      {bd.costo_otra_moneda
                        ? pt.otherCurrencyValue(
                            formatMoneda(bd.costo_otra_moneda.monto, bd.costo_otra_moneda.moneda),
                            formatDiaMes(bd.costo_otra_moneda.fecha)
                          )
                        : "—"}
                    </dd>
                  </div>
                </dl>
                {(sinTarifa > 0 || (bd.peajes_sin_tarifa ?? 0) > 0) && (
                  <p className={ui.muted}>{pt.otherCurrencyPartial}</p>
                )}
              </div>
            )}

            {/* Una de las tres, siempre: el número de arriba es del que alguien se
                fía para salir, y el viento es lo que más lo mueve en ruta. */}
            {result.clima?.aplicado ? (
              <ClimaEnRuta clima={result.clima} num={num} />
            ) : (
              <p className={styles.noWeather}>
                {result.consumo_propio_kwh_km != null
                  ? td.ownConsumption(consumoTexto(num, result.consumo_propio_kwh_km))
                  : pt.noWeather}
              </p>
            )}

            <section className={styles.journey} aria-label={pt.routeTitle}>
              <ol className={styles.steps}>
                <li>
                  <span className={styles.markOrigin} aria-hidden="true" />
                  <h3 className={styles.stepName}>{origenCorto}</h3>
                  {salidaPct != null && (
                    <p className={ui.muted}>
                      {(salida ? pt.leavingNow : pt.departWith)(num(salidaPct))}
                    </p>
                  )}
                  {primary.recharges.length === 0 && <p className={ui.muted}>{pt.noStops}</p>}
                </li>
                {primary.recharges.map((rc, i) => (
                  <TripStop
                    key={i}
                    indice={i}
                    recarga={rc}
                    ruta={primary}
                    respaldos={result.respaldo_paradas?.paradas}
                    detalle={findStationDetail(stations, rc.node_id)}
                    vehicle={vehicle}
                    estado={estadoDe(rc.node_id)}
                    actualizado={estadoEnVivo?.actualizado ?? null}
                    fuente={estadoEnVivo?.fuente ?? ""}
                    num={num}
                    llegada={
                      llegadas?.[i]
                        ? pt.arriveWithPct(num(llegadas[i].batteryPct)) + aLas(llegadas[i].minutos)
                        : null
                    }
                  />
                ))}
                <li>
                  <span className={styles.markDest} aria-hidden="true" />
                  <h3 className={styles.stepName}>{destinoCorto}</h3>
                  {arrivalPct != null && (
                    <p className={ui.muted}>
                      {pt.arriveWithPct(num(arrivalPct))}
                      {summary && aLas(summary.timeMin)}
                    </p>
                  )}
                </li>
              </ol>

              {cargador && (
                <div className={styles.destCharger}>
                  <span className={styles.destIcon} aria-hidden="true">
                    <IconBolt size={20} />
                  </span>
                  <p className={ui.muted}>
                    {pt.destinationCharger(nombreCorto(result.destination))}
                  </p>
                  <h3 className={styles.stepName}>{cargador.nombre}</h3>
                  <p className={ui.muted}>
                    {td.destinationCharger.distance(num(cargador.distancia_km_recta, 1))}{" "}
                    {[
                      cargador.potencia_kw ? `${Math.round(cargador.potencia_kw)} kW` : null,
                      cargador.operador,
                      cargador.direccion,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  {/* No se disimula: si el más cercano está así de lejos, el
                      problema no es el margen, es que ahí no hay dónde cargar. */}
                  {cargador.demasiado_lejos ? (
                    <p className={[styles.destNote, ui.textWarn].join(" ")}>
                      {td.destinationCharger.tooFar}
                    </p>
                  ) : (
                    cargador.cubierto_por_la_reserva &&
                    reservaAplicada && <p className={styles.destNote}>{pt.destinationReachable}</p>
                  )}
                  <p className={styles.destLinks}>
                    {findStationDetail(stations, cargador.node_id) && !live.active && (
                      <button
                        type="button"
                        className={ui.linkAction}
                        onClick={() => selectStation(cargador.node_id)}
                      >
                        {pt.seeStation}
                      </button>
                    )}
                    <ComoLlegar lat={cargador.lat} lon={cargador.lon} nombre={cargador.nombre} />
                  </p>
                </div>
              )}
            </section>

            {rutaParaNavegar && (
              <div className={styles.fullRoute}>
                <NavegarRutaCompleta
                  origen={rutaParaNavegar.origen}
                  paradas={rutaParaNavegar.paradas}
                  destino={rutaParaNavegar.destino}
                />
              </div>
            )}

            <div className={styles.folds}>
              {radares.length > 0 && (
                <details className={ui.fold}>
                  <summary>
                    {pt.radars(radares.length)}
                    <IconChevronDown />
                  </summary>
                  <ol className={styles.radars}>
                    {radares.map((r, i) => (
                      <li key={i}>
                        <button
                          type="button"
                          // Con el viaje en marcha el mapa es el de navegación, que sigue al auto.
                          disabled={live.active}
                          onClick={() => verEnElMapa(leafletMap, r)}
                        >
                          <span className={styles.radarSign} aria-hidden="true">
                            {r.maxspeed_kmh ?? "?"}
                          </span>
                          <span className={styles.radarText}>
                            <span className={styles.radarName}>{r.nombre}</span>
                            <span className={ui.muted}>{pt.radarKm(num(r.km))}</span>
                          </span>
                          <span className="sr-only">
                            {r.maxspeed_kmh != null ? pt.radarMax(r.maxspeed_kmh) : pt.radarNoMax}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </details>
              )}
              <details className={ui.fold}>
                <summary>
                  {pt.moreData}
                  <IconChevronDown />
                </summary>
                <dl className={styles.rows}>
                  <div>
                    <dt>{pt.distance}</dt>
                    <dd>{num(summary.distanceKm)} km</dd>
                  </div>
                  {summary.avgSpeedKmh !== null && (
                    <div>
                      <dt>{pt.avgSpeed}</dt>
                      <dd>{Math.round(summary.avgSpeedKmh)} km/h</dd>
                    </div>
                  )}
                  <div>
                    <dt>{pt.batteryUsed}</dt>
                    <dd>{num(summary.consumedKwh, 1)} kWh</dd>
                  </div>
                  <div>
                    <dt>{pt.tolls}</dt>
                    <dd>{summary.hasTolls ? summary.tollCount || "—" : pt.noTolls}</dd>
                  </div>
                </dl>
              </details>
            </div>

            {/* Interruptor y no casilla: es una preferencia que vale en el momento
                (sistema: «Switch»). Acá, antes de arrancar y durante el viaje, y no
                en una pantalla de ajustes: es la única del viaje en vivo. */}
            {canStart && (
              <Switch
                className={styles.radarToggle}
                checked={radarVibrationEnabled}
                onChange={(checked) => {
                  setRadarVibrationEnabled(checked);
                  setRadarVibrationEnabledState(checked);
                }}
                label={td.live.radarVibration}
              />
            )}
          </>
        )}
      </div>

      {summary && canStart && (
        <div className={ui.foot}>
          {/* "Iniciar viaje" puede rechazarse sin llegar a arrancar (lejos
              del origen, sin GPS, sin HTTPS): el motivo se dice acá, al lado
              del botón que se acaba de tocar. */}
          {!live.active && !live.finished && live.statusText && (
            <p className={ui.alertWarn}>
              <IconAlert size={18} />
              {live.statusText}
            </p>
          )}
          {live.active ? (
            <button type="button" className={ui.btnDanger} onClick={liveTrip.cancel}>
              <IconClose />
              {td.cancelTrip}
            </button>
          ) : (
            <div className={styles.footActions}>
              <button
                type="button"
                className={[ui.btnPrimary, styles.startBtn].join(" ")}
                onClick={liveTrip.start}
              >
                <IconNavigate />
                {live.finished ? td.startTripAgain : td.startTrip}
              </button>
              <button
                type="button"
                className={[ui.btnOutline, ui.btnLarge, styles.cancelBtn].join(" ")}
                onClick={cancelPlan}
              >
                {td.cancelPlan}
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

/**
 * El clima que la API usó para corregir el consumo: viento de frente o de cola
 * promedio sobre la ruta, temperatura y cuánto cambió el consumo. Lleva la
 * fuente con link porque la licencia de Open-Meteo (CC BY 4.0) pide citarla.
 */
function ClimaEnRuta({
  clima,
  num,
}: {
  clima: Extract<Clima, { aplicado: true }>;
  num: (n: number, decimals?: number) => string;
}) {
  const { t } = useTranslation();
  const w = t.map.tripDashboard.weather;
  // Menos de 5 km/h de frente o de cola no mueve nada que valga la pena decir.
  const frente = clima.viento_frente_kmh;
  const viento =
    frente >= 5 ? w.headwind(num(frente)) : frente <= -5 ? w.tailwind(num(-frente)) : w.calm;
  const pct = Math.round(clima.total_pct);
  const cambio = pct >= 1 ? w.more(num(pct)) : pct <= -1 ? w.less(num(-pct)) : w.same;
  return (
    <div className={styles.weather} data-testid="clima-en-ruta">
      <IconWind />
      <div>
        <p className={styles.weatherLine}>{w.line(viento, w.temp(num(clima.temperatura_c)))}</p>
        <p className={ui.muted}>
          {cambio}{" "}
          <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
            {w.source}
          </a>
        </p>
      </div>
    </div>
  );
}
