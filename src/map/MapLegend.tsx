import { useTranslation } from "../i18n/LanguageProvider";
import { useStationStatus } from "./useStationStatus";
import marcas from "./markers.module.css";
import styles from "./MapLegend.module.css";

/**
 * Qué quiere decir la insignia de cada pin. Solo con datos en vivo: sin ellos
 * los pines no llevan insignia y la referencia explicaría algo que no está.
 */
export function MapLegend() {
  const { t } = useTranslation();
  const { datos } = useStationStatus();
  if (!datos) return null;
  const e = t.map.stationStatus.estado;
  return (
    <div className={styles.legend}>
      <p>{t.map.layers.stationsLayer.legend(datos.fuente)}</p>
      <ul>
        <li>
          <i className={marcas.badgeDisponible} aria-hidden="true" />
          {e.disponible}
        </li>
        <li>
          <i className={marcas.badgeOcupado} aria-hidden="true" />
          {e.ocupado}
        </li>
        <li>
          <i className={marcas.badgeFuera} aria-hidden="true" />
          {e.fuera_de_servicio}
        </li>
      </ul>
    </div>
  );
}
