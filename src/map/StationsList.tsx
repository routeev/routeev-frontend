import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { stationSummariesQuery } from "./stationSummariesQuery";
import { useTranslation } from "../i18n/LanguageProvider";
import { Regalo } from "../season/NavidadDecor";
import { haversineKm, normalizeForSearch } from "../shared/geo";
import { Switch } from "../shared/Switch";
import { timeAgo } from "../shared/timeAgo";
import { selectedVehicle, useMapStore } from "./mapStore";
import { IconAlert, IconRetry, IconSearch, STAR_PATH } from "./panelIcons";
import ui from "./panel.module.css";
import styles from "./StationsList.module.css";
import { libresDeEstacion } from "./picos";
import { matchesStationFilter } from "./stationFilter";
import { useStationStatus } from "./useStationStatus";

interface StationsListProps {
  loadFailed: boolean;
  onRetry: () => void;
}

/**
 * La pestaña "Estaciones": buscador y filtros fijos arriba, y la lista con su
 * propio scroll -- son ~260 filas, y con el buscador adentro del mismo scroll
 * había que volver arriba de todo para cambiar la búsqueda. Elegir una abre
 * el detalle (StationDetailPanel) en esta misma pestaña.
 */
export function StationsList({ loadFailed, onRetry }: StationsListProps) {
  const { t, lang } = useTranslation();
  const sp = t.map.panel.stations;
  const stations = useMapStore((s) => s.stations);
  const leafletMap = useMapStore((s) => s.leafletMap);
  const selectStation = useMapStore((s) => s.selectStation);
  const summariesQuery = useQuery(stationSummariesQuery);
  const filter = useMapStore((s) => s.stationFilter);
  const setFilter = useMapStore((s) => s.setStationFilter);
  const [search, setSearch] = useState("");
  const auto = useMapStore(selectedVehicle);
  const soloMiAuto = useMapStore((s) => s.soloMiAuto);
  const setSoloMiAuto = useMapStore((s) => s.setSoloMiAuto);
  const myPosition = useMapStore((s) => s.myPosition);
  const { datos: enVivo, estadoDe } = useStationStatus();

  // Con la ubicación, de la más cerca a la más lejos; sin ella, el orden de siempre.
  const ordenadas = useMemo(() => {
    if (!myPosition) return stations.map((s) => ({ s, km: null }));
    return stations
      .map((s) => ({ s, km: haversineKm(myPosition[0], myPosition[1], s.lat, s.lon) }))
      .sort((a, b) => a.km - b.km);
  }, [stations, myPosition]);

  if (loadFailed) {
    return (
      <div className={ui.body}>
        <div role="alert" className={styles.failed}>
          <span className={styles.failedIcon}>
            <IconAlert size={22} />
          </span>
          <p className={styles.failedTitle}>{sp.loadFailedTitle}</p>
          <p className={ui.muted}>{sp.loadFailedBody}</p>
          <button
            type="button"
            className={[ui.btnOutline, ui.btnStrong].join(" ")}
            onClick={onRetry}
          >
            <IconRetry />
            {t.map.panel.plan.retry}
          </button>
        </div>
      </div>
    );
  }

  const q = normalizeForSearch(search.trim());
  const shown = ordenadas.filter(({ s }) => {
    if (!matchesStationFilter(s, filter, soloMiAuto ? auto : null)) return false;
    return (
      !q || normalizeForSearch(`${s.nombre} ${s.departamento ?? ""} ${s.direccion}`).includes(q)
    );
  });
  const conDecimales = (n: number, d: number) =>
    n.toLocaleString(lang === "es" ? "es-UY" : "en-US", {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    });
  const sc = t.map.stationStatus;
  const cuando = enVivo?.actualizado
    ? timeAgo(enVivo.actualizado, {
        haceMin: sc.hace,
        haceHoras: (h) => sc.hace(h * 60),
        reciente: sc.reciente,
      })
    : sc.reciente;

  return (
    <div className={styles.wrap}>
      <div className={styles.controls}>
        <label className={styles.search}>
          <IconSearch />
          <input
            type="search"
            className={styles.searchInput}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={sp.search}
            aria-label={sp.search}
          />
        </label>
        <div className={styles.filters}>
          {(["all", "fast", "ute", "priv"] as const).map((f) => (
            <button
              key={f}
              type="button"
              className={styles.filterBtn}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {sp.filters[f]}
            </button>
          ))}
        </div>
        {auto && (
          <Switch
            className={styles.myCar}
            checked={soloMiAuto}
            onChange={setSoloMiAuto}
            label={sp.worksWithMyCar}
          />
        )}
        <p className={styles.count}>
          {stations.length === 0
            ? sp.loading
            : `${sp.count(shown.length)}${filter === "fast" ? ` ${sp.countFast}` : ""}`}
          {stations.length > 0 && myPosition && `, ${sp.byDistance}`}
          {/* El estado es de un tercero y de un momento: se dice una vez, acá. */}
          {stations.length > 0 && enVivo && (
            <span className={styles.source}>{sp.statusSource(enVivo.fuente, cuando)}</span>
          )}
        </p>
      </div>

      <ul className={styles.list}>
        {shown.map(({ s: st, km }) => {
          const summary = summariesQuery.data?.[String(st.node_id)];
          const sub = [st.departamento, st.operador].filter(Boolean).join(", ");
          const estado = estadoDe(st.node_id);
          const picos = libresDeEstacion(estado);
          // Sin picos, el estado general; sin dato (o «desconocido»), nada.
          const vivo = picos
            ? {
                texto: t.map.stationPicos.libresDe(picos.libres, picos.total),
                hay: picos.libres > 0,
              }
            : estado && !estado.picos?.length && estado.estado !== "desconocido"
              ? { texto: sc.estado[estado.estado], hay: estado.estado === "disponible" }
              : null;
          return (
            <li key={st.node_id}>
              <button
                type="button"
                className={styles.row}
                onClick={() => {
                  selectStation(st.node_id);
                  leafletMap?.setView([st.lat, st.lon], 16);
                }}
              >
                <span className={styles.rowText}>
                  <span className={styles.rowName}>{st.nombre}</span>
                  <span className={styles.rowSub}>{sub}</span>
                  {(vivo || km != null) && (
                    <span className={styles.rowLive}>
                      {vivo && (
                        <span className={vivo.hay ? styles.free : styles.busy}>{vivo.texto}</span>
                      )}
                      {km != null && <span>{sp.away(conDecimales(km, km < 10 ? 1 : 0))}</span>}
                    </span>
                  )}
                </span>
                <span className={styles.rowMeta}>
                  <span className={styles.kw}>
                    {st.potencia_kw}
                    <span className={ui.unit}>kW</span>
                  </span>
                  {summary && summary.count > 0 && summary.avg_rating != null && (
                    <span className={styles.rating}>
                      <svg
                        viewBox="0 0 24 24"
                        width="12"
                        height="12"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d={STAR_PATH} />
                      </svg>
                      {conDecimales(summary.avg_rating, 1)} ({summary.count})
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
        {stations.length > 0 && shown.length === 0 && (
          <li className={styles.empty}>
            <Regalo />
            {q ? sp.noMatch(search.trim()) : sp.noMatchFilter}
          </li>
        )}
      </ul>
    </div>
  );
}
