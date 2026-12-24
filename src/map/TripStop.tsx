import type { EstacionPoi, RouteResult, RespaldoParada } from "../api/route";

import type { Station } from "../api/graph";
import type { Vehicle } from "../api/vehicles";
import { useTranslation } from "../i18n/LanguageProvider";
import { formatDuration, formatUyu } from "../shared/format";
import { ComoLlegar } from "./ComoLlegar";
import { IconAlert, IconChevronDown } from "./panelIcons";
import { StationStatusChip } from "./StationStatusChip";
import { pctOfCapacity } from "./tripStats";
import type { useStationStatus } from "./useStationStatus";
import ui from "./panel.module.css";
import styles from "./TripDashboard.module.css";

// Precio unitario ($/min) con dos decimales es-UY. El mapa no importa nada del
// showroom (donde vive num()) y no vale la pena cruzar módulos por una línea:
// mismo criterio de formato, helper local.
function precioUnitario(valor: number): string {
  return valor.toLocaleString("es-UY", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

interface TripStopProps {
  /** Desde 0: se numera desde 1, igual que en el mapa. */
  indice: number;
  recarga: RouteResult["recharges"][number];
  ruta: RouteResult;
  respaldos: RespaldoParada[] | undefined;
  /** La estación en el catálogo; null si es de afuera o ya no está. */
  detalle: Station | null;
  vehicle: Vehicle | null;
  estado: ReturnType<ReturnType<typeof useStationStatus>["estadoDe"]>;
  actualizado: string | null;
  fuente: string;
  num: (n: number, decimals?: number) => string;
  /** «Llegás con 18 %, a las 14:20»; null si no se puede saber. */
  llegada: string | null;
}

/**
 * Una parada de carga del recorrido: cuánto se carga, cuánto lleva y cuánto
 * sale. Lo que puede arruinar la parada (sin cable, equipo con fallas) va a la
 * vista; cómo llegar, el respaldo y lo que hay cerca, plegado.
 */
export function TripStop({
  indice: i,
  recarga: rc,
  ruta,
  respaldos,
  detalle,
  vehicle,
  estado,
  actualizado,
  fuente,
  num,
  llegada,
}: TripStopProps) {
  const { t } = useTranslation();
  const td = t.map.tripDashboard;
  const pt = t.map.panel.trip;
  const bd = ruta.breakdown;
  const total = ruta.recharges.length;

  const addedPct = pctOfCapacity(rc.added_kwh, vehicle);
  // recargas_costos viene alineado 1 a 1 con recharges, y la misma estación
  // puede aparecer dos veces (ida y vuelta). Sin alinear, se busca por node_id.
  const costos = bd.recargas_costos;
  const tarifa =
    costos && costos.length === total
      ? costos[i]
      : costos?.find((c) => c.node_id === String(rc.node_id));
  const filaRespaldo =
    respaldos && respaldos.length === total
      ? respaldos[i]
      : respaldos?.find((p) => p.node_id === String(rc.node_id));
  const respaldo = filaRespaldo?.respaldo ?? null;

  // Comercios a pie desde la parada. Los que no entran en el rato de ESTA
  // parada van al final y atenuados: saberlos igual sirve.
  const pois: EstacionPoi[] =
    bd.recargas_pois?.length === total
      ? [...bd.recargas_pois[i]!].sort(
          (a, b) => Number(b.entra_en_la_parada) - Number(a.entra_en_la_parada)
        )
      : [];

  // Avisos de la parada para este auto (códigos de la API, ver
  // breakdown.recargas_avisos). Solo se muestran los que la interfaz sabe decir:
  // un código nuevo de una API más reciente se ignora en vez de mostrarse crudo.
  const avisos = (bd.recargas_avisos?.length === total ? (bd.recargas_avisos[i] ?? []) : []).filter(
    (codigo): codigo is keyof typeof td.stopCard.avisos => codigo in td.stopCard.avisos
  );

  // Lo que usa este auto, no lo principal de la estación: un GB/T sin adaptador
  // puede cargar a 7 kW por Tipo 2 donde hay un CCS2 de 60. Los viajes viejos no
  // lo traen y siguen con los datos de la estación.
  const enUso = rc.en_uso;
  const carga = enUso
    ? [
        enUso.potencia_kw != null &&
          `${num(enUso.potencia_kw, Number.isInteger(enUso.potencia_kw) ? 0 : 1)} kW`,
        enUso.conector,
      ]
        .filter(Boolean)
        .join(", ")
    : detalle
      ? `${detalle.potencia_kw} kW, ${detalle.tipo_conector}`
      : "";
  const lugar = [detalle?.direccion, carga].filter(Boolean).join(". ");

  const hayUbicacion = rc.lat != null && rc.lon != null;
  const ocupacion =
    tarifa?.tarifa_conocida &&
    tarifa.ocupacion_uyu_min != null &&
    tarifa.ocupacion_tolerancia_min != null
      ? td.stopCard.occupationValue(
          precioUnitario(tarifa.ocupacion_uyu_min),
          tarifa.ocupacion_tolerancia_min
        )
      : null;
  // Operadores sin tarifario publicado: el costo sale de un rango relevado.
  const min = tarifa?.tarifa_uyu_kwh_min;
  const max = tarifa?.tarifa_uyu_kwh_max;
  const precioAproximado =
    tarifa?.tarifa_aproximada && min != null && max != null
      ? t.map.panel.price.perKwh(precioUnitario(min), max > min ? precioUnitario(max) : null)
      : null;
  const franjaCara =
    tarifa?.tarifa_en_franja_cara && tarifa.tarifa_franja_min_uyu_kwh != null
      ? td.stopCard.horarioCaroValue(precioUnitario(tarifa.tarifa_franja_min_uyu_kwh))
      : null;

  return (
    <li>
      <span className={styles.markStop} aria-hidden="true">
        {i + 1}
      </span>
      <h3 className={styles.stepName}>{rc.station_name}</h3>
      {llegada && <p className={styles.stopArrival}>{llegada}</p>}
      {lugar && <p className={ui.muted}>{lugar}</p>}
      {/* Estación de Argentina o Brasil: la fuente se muestra siempre (Open
          Charge Map pide atribución visible) y se dice que nadie la verificó. */}
      {rc.afuera && (
        <p className={ui.muted}>
          {pt.abroadSource}:{" "}
          {rc.afuera.fuente_url ? (
            <a href={rc.afuera.fuente_url} target="_blank" rel="noopener noreferrer">
              {rc.afuera.atribucion ?? rc.afuera.fuente}
            </a>
          ) : (
            (rc.afuera.atribucion ?? rc.afuera.fuente)
          )}
          {!rc.afuera.verificada && <span className={ui.textWarn}>. {pt.abroadUnverified}</span>}
        </p>
      )}
      {/* Estado en vivo, con su fuente y su hora. Sin dato no se dibuja nada y
          nunca bloquea el viaje (ver StationStatusChip). */}
      <div className={styles.stopStatus}>
        <StationStatusChip compact estado={estado} actualizado={actualizado} fuente={fuente} />
      </div>

      <dl className={styles.stopNumbers}>
        <div>
          <dt>{pt.stopAdd}</dt>
          <dd>{addedPct !== null ? `+${num(addedPct)} %` : `+${num(rc.added_kwh, 1)} kWh`}</dd>
        </div>
        <div>
          <dt>{pt.stopTime}</dt>
          <dd>{formatDuration(rc.time_min)}</dd>
        </div>
        <div>
          <dt>{pt.stopCost}</dt>
          <dd>
            {tarifa?.costo_uyu != null
              ? `${tarifa.tarifa_aproximada ? "≈ " : ""}${formatUyu(tarifa.costo_uyu)}`
              : pt.noRate}
          </dd>
        </div>
      </dl>

      {avisos.length > 0 && (
        <div className={styles.stopNotice}>
          <IconAlert size={18} />
          <div>
            <strong>{pt.notice}</strong>
            {avisos.map((codigo) => (
              <p key={codigo}>{td.stopCard.avisos[codigo]}</p>
            ))}
          </div>
        </div>
      )}

      {/* lat/lon opcionales: un replay del historial anterior a la v2 no los trae. */}
      {(hayUbicacion ||
        ocupacion ||
        precioAproximado ||
        franjaCara ||
        respaldo ||
        pois.length > 0) && (
        <details className={ui.fold}>
          <summary>
            {pt.stopMore}
            <IconChevronDown />
          </summary>
          <dl className={styles.rows}>
            {hayUbicacion && (
              <div>
                <dt>{t.map.directions.label}</dt>
                <dd>
                  <ComoLlegar lat={rc.lat!} lon={rc.lon!} nombre={rc.station_name} />
                </dd>
              </div>
            )}
            {/* Si este cargador no funciona, ¿a dónde se va? Para cuando estás
                ahí, con la batería justa, es tarde para decidirlo. */}
            {respaldo && (
              <div>
                <dt>{pt.backup}</dt>
                <dd>
                  {td.stopCard.backupValue(
                    respaldo.nombre,
                    respaldo.distancia_km_ruta ?? respaldo.distancia_km_recta,
                    respaldo.demasiado_lejos,
                    respaldo.distancia_km_ruta != null
                  )}
                  <span className={styles.backupLinks}>
                    <ComoLlegar lat={respaldo.lat} lon={respaldo.lon} nombre={respaldo.nombre} />
                  </span>
                </dd>
              </div>
            )}
            {precioAproximado && (
              <div>
                <dt>{t.map.panel.price.approx}</dt>
                <dd>{precioAproximado}</dd>
              </div>
            )}
            {/* Ocupación: informativa (corre si te quedás enchufado sin cargar),
                no está sumada en ningún costo. */}
            {ocupacion && (
              <div>
                <dt>{pt.fee}</dt>
                <dd>{ocupacion}</dd>
              </div>
            )}
            {/* Franja horaria (UMT): si llegás en la franja cara, cuánto
                saldría en la más barata. */}
            {franjaCara && (
              <div>
                <dt>{pt.hora}</dt>
                <dd>{franjaCara}</dd>
              </div>
            )}
            {pois.length > 0 && (
              <div>
                <dt>{pt.nearby}</dt>
                <dd>
                  <ul className={styles.pois}>
                    {pois.map((p, j) => (
                      <li key={j} className={p.entra_en_la_parada ? undefined : styles.poiFar}>
                        {p.nombre}
                        <span className={styles.poiMeta}>
                          {[
                            td.stopCard.poiCategoria[p.categoria],
                            td.stopCard.poiDist(p.dist_m),
                            p.entra_en_la_parada ? null : td.stopCard.poiParadaLarga,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        </details>
      )}
    </li>
  );
}
