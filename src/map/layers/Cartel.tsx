import L from "leaflet";
import { useEffect, type ReactNode } from "react";
import { useMap } from "react-leaflet";
import type { EstadoDeEstacion, Station } from "../../api/graph";
import { useTranslation } from "../../i18n/LanguageProvider";
import { corriente } from "../conectores";
import { ConnectorIcon } from "../connectorIcons";
import { StationStatusChip } from "../StationStatusChip";
import { usePhotoUrl, useStationPhotos } from "../stationPhotosQuery";
import styles from "./StationPopup.module.css";

/** Props comunes de los <Popup> del mapa: mismo ancho y mismo estilo para todos. */
// eslint-disable-next-line react-refresh/only-export-components
export const CARTEL = { minWidth: 180, maxWidth: 236, className: styles.popup };

/** Lo que se lee al tocar un pin: el nombre y dos o tres datos. */
export function Cartel({
  titulo,
  foto,
  children,
}: {
  titulo: string;
  foto?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className={styles.cartel}>
      {foto}
      <b className={styles.titulo}>{titulo}</b>
      {children}
    </div>
  );
}

/**
 * La primera foto subida de la estación, arriba del cartel. Sin fotos no se
 * dibuja nada. La de la calle no va: su licencia pide mostrar el autor, y acá
 * no hay lugar (en la ficha se ve en el visor).
 */
export function CartelFoto({ nodeId }: { nodeId: string }) {
  const foto = useStationPhotos(nodeId).data?.fotos.find((f) => f.credito == null);
  return foto ? <Foto path={foto.url} /> : null;
}

function Foto({ path }: { path: string }) {
  const map = useMap();
  const url = usePhotoUrl(path);
  // La foto llega con el cartel ya abierto: Leaflet tiene que volver a medirlo
  // para que no quede cortado contra el borde del mapa.
  useEffect(() => {
    if (url) map.eachLayer((l) => l instanceof L.Popup && l.update());
  }, [url, map]);
  return url ? <img src={url} alt="" className={styles.foto} /> : null;
}

/**
 * El cartel de una estación: lo justo para saber si sirve. La ficha completa
 * se abre en el panel con el mismo toque.
 */
export function CartelEstacion({
  estacion,
  parada,
  estado,
  actualizado,
  fuente,
}: {
  estacion: Station;
  /** Los números que lleva en la lista del viaje, si es una parada. */
  parada?: number[];
  estado: EstadoDeEstacion | null;
  actualizado: string | null;
  fuente: string;
}) {
  const { t } = useTranslation();
  const picos = estado?.picos ?? [];
  const libres = picos.filter((p) => p.estado === "disponible").length;
  // Un tipo una sola vez, aunque haya dos potencias distintas.
  const tipos = [
    ...new Map(
      (estacion.conectores?.length
        ? estacion.conectores
        : [{ tipo: estacion.tipo_conector, potencia_kw: estacion.potencia_kw }]
      ).map((c) => [c.tipo, corriente(c.tipo, c.potencia_kw)] as const)
    ),
  ];

  return (
    <Cartel titulo={estacion.nombre} foto={<CartelFoto nodeId={String(estacion.node_id)} />}>
      {parada && <p>{t.map.layers.stationsLayer.chargeStop(parada.join(", "))}</p>}
      <p>
        {estacion.operador}, {estacion.potencia_kw} kW
      </p>
      <div className={styles.estado}>
        <StationStatusChip compact estado={estado} actualizado={actualizado} fuente={fuente} />
        {picos.length > 0 && (
          <p className={styles.dato}>{t.map.stationPicos.libresDe(libres, picos.length)}</p>
        )}
      </div>
      <ul className={styles.conectores}>
        {tipos.map(([tipo, c]) => (
          <li key={tipo}>
            <ConnectorIcon tipo={tipo} size={19} />
            {tipo} {c && <span>{c}</span>}
          </li>
        ))}
      </ul>
    </Cartel>
  );
}
