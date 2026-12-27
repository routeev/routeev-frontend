import { useQuery } from "@tanstack/react-query";
import { stationSummariesQuery } from "./stationSummariesQuery";
import { useTranslation } from "../i18n/LanguageProvider";
import { ComoLlegar } from "./ComoLlegar";
import { AUTO_LOCATE_ZOOM } from "./mapConstants";
import { corriente, formaConector } from "./conectores";
import { ConnectorIcon } from "./connectorIcons";
import { IconAlert, IconBack, IconNavigate, IconPlug } from "./panelIcons";
import { StationCerca, StationPrecio } from "./StationFicha";
import { StationPhotos } from "./StationPhotos";
import { StationPicos } from "./StationPicos";
import { StationReviews } from "./StationReviews";
import { StationStatusChip } from "./StationStatusChip";
import { StationStatusReport } from "./StationStatusReport";
import { useMapStore } from "./mapStore";
import { useGoToStation } from "./useGoToStation";
import { useStationFicha } from "./useStationFicha";
import { useStationStatus } from "./useStationStatus";
import ui from "./panel.module.css";
import styles from "./StationDetailPanel.module.css";

interface StationDetailPanelProps {
  /** El "Calcular ruta" de MapPage: lo usa "Ir hasta acá" para calcular apenas fija los puntos. */
  onCalculate: () => void;
  /** Origen y destino ya quedaron puestos: el panel pasa a la pestaña Viaje. */
  onGoTo?: () => void;
}

/**
 * Detalle de la estación elegida, dentro de la pestaña "Estaciones": clickearla
 * en el mapa o en la lista hace lo mismo, selectStation(id). Tiene la pestaña
 * entera para ella, así el formulario de reseña y las fotos tienen lugar.
 */
export function StationDetailPanel({ onCalculate, onGoTo }: StationDetailPanelProps) {
  const { t, lang } = useTranslation();
  const sp = t.map.panel.stations;
  const sd = t.map.stationDetailRows;
  const goToStation = useGoToStation(onCalculate, onGoTo);
  const stations = useMapStore((s) => s.stations);
  const selectedStationId = useMapStore((s) => s.selectedStationId);
  const selectStation = useMapStore((s) => s.selectStation);
  const leafletMap = useMapStore((s) => s.leafletMap);
  const myPosition = useMapStore((s) => s.myPosition);
  const { datos: estadoEnVivo, estadoDe } = useStationStatus();
  const summariesQuery = useQuery(stationSummariesQuery);
  const ficha = useStationFicha(selectedStationId);

  const station = stations.find((s) => s.node_id === selectedStationId);
  if (!station) return null;

  function goBack() {
    selectStation(null);
    // El mapa quedó centrado en la estación: volver a la lista sin esto lo
    // dejaba mirando ese punto, en vez de la vista con la que se abre /app.
    if (myPosition) leafletMap?.setView(myPosition, AUTO_LOCATE_ZOOM);
    // Si el popup del marcador seguía abierto (se llegó por el mapa), lo
    // cierra también: las dos formas de salir quedan sincronizadas.
    leafletMap?.closePopup();
  }

  const connectors = station.conectores?.length
    ? station.conectores
    : [{ tipo: station.tipo_conector, potencia_kw: station.potencia_kw, cantidad: 1 }];
  const sinCable = station.conectores?.some((c) => c.con_cable === false) ?? false;
  const estado = estadoDe(station.node_id);
  const maxKw = Math.max(station.potencia_kw, ...connectors.map((c) => c.potencia_kw));
  const summary = summariesQuery.data?.[String(station.node_id)];
  const ratingText =
    summary && summary.count > 0 && summary.avg_rating != null
      ? `${summary.avg_rating.toLocaleString(lang === "es" ? "es-UY" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ★ (${summary.count})`
      : null;
  const subtitle = [station.departamento, station.operador].filter(Boolean).join(", ");

  return (
    <>
      <div className={ui.body}>
        <button type="button" className={styles.back} onClick={goBack}>
          <IconBack />
          {sp.back}
        </button>
        {/* Reconocer el lugar al llegar. Sin fotos no ocupa lugar. */}
        <StationPhotos nodeId={String(station.node_id)} lugar="arriba" />
        <h2 className={styles.title}>{station.nombre}</h2>
        <p className={styles.subtitle}>
          {subtitle}
          {ratingText && (
            <span className={styles.rating}>
              <span className="sr-only">{sp.rating}: </span>
              {ratingText}
            </span>
          )}
        </p>
        {/* Lo primero que decide si esta parada sirve. Sin dato no se dibuja
            nada (ver StationStatusChip). */}
        <StationStatusChip
          estado={estado}
          actualizado={estadoEnVivo?.actualizado ?? null}
          fuente={estadoEnVivo?.fuente ?? ""}
        />
        <p className={styles.power}>
          <strong>{maxKw}</strong> <span>{sp.maxPower}</span>
        </p>

        {/* Pico por pico cuando la fuente lo da; si no, los conectores que
            tiene la estación, con el mismo dibujo y sin estado. */}
        {estado?.picos?.length ? (
          <StationPicos
            estado={estado}
            actualizado={estadoEnVivo?.actualizado ?? null}
            fuente={estadoEnVivo?.fuente ?? ""}
          />
        ) : (
          <ul className={styles.connectors} aria-label={sp.connectorsTitle}>
            {connectors.map((c, i) => (
              <li key={i}>
                <span className={styles.connectorIcon}>
                  {/* El frente del conector cuando lo tenemos dibujado; si no, el enchufe genérico. */}
                  {formaConector(c.tipo) ? <ConnectorIcon tipo={c.tipo} size={26} /> : <IconPlug />}
                </span>
                <span>
                  <b>{c.tipo}</b>
                  <small>
                    {[corriente(c.tipo, c.potencia_kw), `${c.potencia_kw} kW`]
                      .filter(Boolean)
                      .join(", ")}
                  </small>
                </span>
                <span className={styles.connectorCount}>{sp.connectors(c.cantidad)}</span>
              </li>
            ))}
          </ul>
        )}
        {sinCable && (
          <p className={styles.noCable}>
            <IconAlert size={18} />
            {t.map.tripDashboard.stopCard.avisos.sin_cable}
          </p>
        )}

        {ficha && <StationPrecio precios={ficha.precios} />}

        {ficha && <StationCerca key={station.node_id} cerca={ficha.cerca} />}

        <section className={styles.section}>
          <h3 className={ui.sectionTitle}>{sp.info}</h3>
          <dl className={styles.info}>
            <div>
              <dt>{sd.address}</dt>
              <dd>{station.direccion}</dd>
            </div>
            {/* Al lado de la dirección, que es lo que hasta ahora había que
                copiar a mano en Waze. El botón de abajo planifica con RouteEV;
                esto es para manejar. */}
            <div>
              <dt>{t.map.directions.label}</dt>
              <dd>
                <ComoLlegar lat={station.lat} lon={station.lon} nombre={station.nombre} />
              </dd>
            </div>
            {/* Lo que alguien parado frente al cargador necesita saber: con qué
                se paga ahí y dónde bajarlo. NO es lo mismo que el operador
                (Mobility se paga con la app de EVE). Los dos links, porque en
                la web no sabemos qué teléfono tiene. Sin datos no se muestra
                nada: un null es "no sabemos", no "es gratis". */}
            {station.pago && (
              <div>
                <dt>{sd.payWith}</dt>
                <dd>
                  {station.pago.app}
                  <span className={styles.stores}>
                    <a href={station.pago.android_url} target="_blank" rel="noopener noreferrer">
                      {sd.getOnAndroid}
                    </a>
                    <a href={station.pago.ios_url} target="_blank" rel="noopener noreferrer">
                      {sd.getOnIphone}
                    </a>
                  </span>
                </dd>
              </div>
            )}
            <div>
              <dt>{sd.coordinates}</dt>
              <dd>
                {station.lat.toFixed(4)}, {station.lon.toFixed(4)}
              </dd>
            </div>
            {station.nota && (
              <div>
                <dt>{sp.note}</dt>
                <dd>{station.nota}</dd>
              </div>
            )}
          </dl>
        </section>

        <div className={styles.section}>
          <StationPhotos nodeId={String(station.node_id)} lugar="abajo" />
        </div>
        <div className={styles.section}>
          <StationStatusReport nodeId={String(station.node_id)} />
        </div>
        <div className={styles.section}>
          <StationReviews nodeId={String(station.node_id)} />
        </div>
      </div>

      <div className={ui.foot}>
        {goToStation.error && (
          <p role="alert" className={ui.alertDanger}>
            <span className={ui.alertText}>{goToStation.error}</span>
          </p>
        )}
        <button
          type="button"
          className={ui.btnPrimary}
          onClick={() => goToStation.goTo(station)}
          disabled={goToStation.busy}
        >
          {goToStation.busy ? <span className={ui.spinner} aria-hidden="true" /> : <IconNavigate />}
          {goToStation.busy ? t.map.stationDetail.locatingYou : t.map.stationDetail.goHere}
        </button>
      </div>
    </>
  );
}
