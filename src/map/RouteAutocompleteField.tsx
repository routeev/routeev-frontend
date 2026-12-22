import { useQuery } from "@tanstack/react-query";
import { useMemo, useRef, useState } from "react";
import { geocode, getLocalidades } from "../api/graph";
import type { GraphNode } from "../api/graph";
import { useTranslation } from "../i18n/LanguageProvider";
import { normalizeForSearch } from "../shared/geo";
import { useDebouncedValue } from "../shared/useDebouncedValue";
import { sugerirLugares, type SugerenciaLugar } from "./lugares";
import { useMapStore, type SearchableNode } from "./mapStore";
import {
  IconCity,
  IconClose,
  IconCrosshair,
  IconDepartment,
  IconPin,
  IconSearch,
  IconStreet,
} from "./panelIcons";
import { fromNode, type RoutePoint } from "./routePoint";
import styles from "./RouteAutocompleteField.module.css";

type Item =
  SugerenciaLugar | { type: "node"; node: SearchableNode } | { type: "geocode"; label: string };

// Total de sugerencias, sin contar "buscar como dirección": los lugares
// (departamentos y ciudades) van primero y las calles completan el resto.
const MAX_SUGERENCIAS = 8;

function localMatches(query: string, nodes: SearchableNode[]): SearchableNode[] {
  const q = normalizeForSearch(query);
  if (!q) return [];
  const scored: { node: SearchableNode; idx: number }[] = [];
  for (const n of nodes) {
    const idx = n._norm.indexOf(q);
    if (idx !== -1) scored.push({ node: n, idx });
  }
  scored.sort((a, b) => a.idx - b.idx || a.node.name.length - b.node.name.length);
  return scored.slice(0, 8).map((s) => s.node);
}

interface RouteAutocompleteFieldProps {
  /** "stop" es una parada intermedia: se identifica con `slotKey` y se numera con `index` (desde 0). */
  role: "origin" | "destination" | "stop";
  slotKey?: number;
  index?: number;
  placeholder: string;
  /** Este rol se está marcando AHORA: el mapa está esperando un toque. */
  isPicking?: boolean;
  /** Sin esto no hay botón de chincheta: las paradas se eligen buscando, no tocando el mapa. */
  onPickTarget?: () => void;
}

/**
 * Una fila del bloque Desde/Hasta de "Planificar" (ver PlanView): la viñeta, el
 * rótulo a la vista, el campo con autocompletado y un solo botón: la chincheta
 * para marcar en el mapa mientras está vacío, la «x» cuando ya tiene un lugar.
 *
 * Si hay un mensaje (lo que encontró la búsqueda de una dirección) va debajo de
 * la fila. El botón de invertir es de la tarjeta, no de cada campo. La lista de sugerencias se posiciona contra esa tarjeta, así cae debajo
 * del bloque entero y ocupa todo su ancho.
 */
export function RouteAutocompleteField({
  role,
  slotKey,
  index = 0,
  placeholder,
  isPicking = false,
  onPickTarget,
}: RouteAutocompleteFieldProps) {
  const { t } = useTranslation();
  const ra = t.map.routeAutocomplete;
  const searchableNodes = useMapStore((s) => s.searchableNodes);
  const node = useMapStore((s) =>
    role === "stop"
      ? (s.paradas.find((p) => p.key === slotKey)?.point ?? null)
      : role === "origin"
        ? s.originNode
        : s.destinationNode
  );
  const setOrigin = useMapStore((s) => s.setOrigin);
  const setDestination = useMapStore((s) => s.setDestination);
  const setParada = useMapStore((s) => s.setParada);
  const clearOrigin = useMapStore((s) => s.clearOrigin);
  const clearDestination = useMapStore((s) => s.clearDestination);
  const removeParada = useMapStore((s) => s.removeParada);
  const setNode = (p: RoutePoint) => {
    if (role === "origin") setOrigin(p);
    else if (role === "destination") setDestination(p);
    else if (slotKey != null) setParada(slotKey, p);
  };
  // En una parada la "x" saca el campo entero: una parada vacía no tiene sentido.
  const clearNode = () => {
    if (role === "origin") clearOrigin();
    else if (role === "destination") clearDestination();
    else if (slotKey != null) removeParada(slotKey);
  };
  const setPickMode = useMapStore((s) => s.setPickMode);

  const [editingText, setEditingText] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [result, setResult] = useState<{ text: string; kind: "warn" | "error" | "" } | null>(null);
  const [busy, setBusy] = useState(false);
  const blurTimeout = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Si el punto se fija por una vía externa al propio input -- click en el
  // mapa (ClickToPick), "usar mi ubicación", o un replay de historial -- hay
  // que soltar cualquier texto tipeado sin confirmar, o el input queda
  // mostrando ese texto viejo para siempre en vez del nombre real del punto
  // recién elegido (editingText solo se limpiaba en chooseNode/chooseGeocode,
  // que son el camino "interno"; ver bug reportado en destino). Se ajusta
  // durante el render (patrón de React para "resetear estado cuando cambia
  // un prop") en vez de en un efecto, para no pagar un commit extra.
  //
  // Se mira la REVISION del store, no el id del nodo. Con el id, un toque del
  // mapa que resuelve al mismo nodo del grafo ya guardado no cambiaba nada --
  // el texto viejo se quedaba pegado encima de una chincheta que igual se
  // movió, y la persona veía su búsqueda a medio escribir sobre un punto que
  // ya no era el que había buscado. La revisión sube con cada escritura, sin
  // importar si el nodo resultó ser el mismo (ver mapStore.ts).
  const revision = useMapStore((s) =>
    role === "stop"
      ? (s.paradas.find((p) => p.key === slotKey)?.revision ?? 0)
      : role === "origin"
        ? s.originRevision
        : s.destinationRevision
  );
  const [prevRevision, setPrevRevision] = useState(revision);
  if (revision !== prevRevision) {
    setPrevRevision(revision);
    setEditingText(null);
    // La lista de sugerencias no se cerraba por este camino: después de un
    // toque en el mapa quedaba desplegada tapando el campo que se acababa de
    // completar sola.
    setOpen(false);
    setActiveIndex(-1);
  }

  const value = editingText ?? node?.name ?? "";
  // El input queda controlado por editingText (sin lag visual); el escaneo
  // sobre searchableNodes (hasta 3000 items, solucion.md 2.2/2.11) espera a
  // que la persona deje de tipear un instante, mismo patron que ya usa
  // useShowroomCatalog con useDebouncedValue.
  const debouncedEditingText = useDebouncedValue(editingText, 120);
  // Misma queryKey en los dos campos (origen y destino): se pide una sola vez.
  // No cambia mientras la API corre, de ahí staleTime: Infinity.
  const localidadesQ = useQuery({
    queryKey: ["localidades"],
    queryFn: getLocalidades,
    staleTime: Infinity,
  });
  const localidades = localidadesQ.data?.localidades;
  const items = useMemo<Item[]>(() => {
    const q = (debouncedEditingText ?? "").trim();
    if (!q) return [];
    const lugares: Item[] = sugerirLugares(q, localidades ?? []);
    const calles = localMatches(q, searchableNodes)
      .slice(0, Math.max(0, MAX_SUGERENCIAS - lugares.length))
      .map((n): Item => ({ type: "node", node: n }));
    const matches = [...lugares, ...calles];
    if (q.length >= 3) matches.push({ type: "geocode", label: q });
    return matches;
  }, [debouncedEditingText, searchableNodes, localidades]);

  function chooseNode(n: GraphNode) {
    // Un punto del autocompletado o de la geocodificación ya viene con su
    // nombre, así que no hace falta ir a buscarlo (ver pointName.ts).
    setNode(fromNode(n));
    if (role === "origin") setPickMode("destination");
    setEditingText(null);
    setOpen(false);
    setResult(null);
  }

  async function chooseGeocode(label: string) {
    setOpen(false);
    setBusy(true);
    setResult({ text: ra.searching, kind: "" });
    try {
      const res = await geocode(label);
      if (res.node === null) {
        // Argentina o Brasil (viajes por los corredores): no hay cruce del grafo de
        // Uruguay, se usa la coordenada que encontró la API.
        chooseNode({
          id: `geocode-${res.lat},${res.lon}`,
          name: res.matched_address,
          lat: res.lat,
          lon: res.lon,
        });
        setResult({ text: ra.addressFoundAbroad(res.matched_address, res.pais ?? ""), kind: "" });
        return;
      }
      chooseNode(res.node);
      let msg = ra.addressFound(res.matched_address);
      let kind: "warn" | "" = "";
      if (res.distance_to_node_km > 2) {
        msg += ra.addressImprecise(res.distance_to_node_km.toFixed(1));
        kind = "warn";
      }
      setResult({ text: msg, kind });
    } catch (err) {
      setResult({
        text: err instanceof Error ? err.message : ra.addressSearchError,
        kind: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  // Elegido un extremo, el foco pasa al que falta. Con los dos puestos, en el
  // celular se suelta el campo para que se cierre el teclado, que tapa el resto.
  function siguienteCampo() {
    const s = useMapStore.getState();
    const falta =
      role === "origin" && s.destinationNode == null
        ? "destination"
        : role === "destination" && s.originNode == null
          ? "origin"
          : null;
    if (falta) document.getElementById(`${falta}-input`)?.focus();
    else if (window.matchMedia?.("(pointer: coarse)").matches)
      document.getElementById(`${role}-input`)?.blur();
  }

  function chooseItem(item: Item | undefined) {
    if (!item) return;
    chooseValue(item);
    // Buscar una dirección tarda y puede fallar: el foco se queda donde está.
    if (item.type !== "geocode") siguienteCampo();
  }

  function chooseValue(item: Item) {
    if (item.type === "node") chooseNode(item.node);
    else if (item.type === "geocode") void chooseGeocode(item.label);
    else if (item.type === "departamento") {
      // Un departamento no es un punto: se usa su capital, y se avisa.
      const { capital } = item;
      chooseNode({
        id: `depto-${item.departamento}`,
        name: ra.departmentValue(item.departamento),
        lat: capital.lat,
        lon: capital.lon,
      });
      setResult({ text: ra.departmentChosen(capital.nombre), kind: "" });
    } else {
      const { localidad } = item;
      chooseNode({
        id: `localidad-${localidad.nombre}-${localidad.departamento}`,
        name: ra.cityValue(localidad.nombre, localidad.departamento),
        lat: localidad.lat,
        lon: localidad.lon,
      });
    }
  }

  function itemKey(item: Item): string {
    if (item.type === "node") return item.node.id;
    if (item.type === "geocode") return `geocode-${item.label}`;
    if (item.type === "departamento") return `depto-${item.departamento}`;
    return `localidad-${item.localidad.nombre}-${item.localidad.departamento}`;
  }

  function itemContent(item: Item) {
    const [titulo, tipo, detalle, icono] =
      item.type === "geocode"
        ? [item.label, ra.kindAddress, ra.searchAsAddress, <IconSearch size={22} />]
        : item.type === "departamento"
          ? [
              item.departamento,
              ra.kindDepartment,
              ra.departmentHint(item.capital.nombre),
              <IconDepartment />,
            ]
          : item.type === "localidad"
            ? [
                item.localidad.nombre,
                ra.kindCity,
                item.localidad.es_capital
                  ? ra.capitalOf(item.localidad.departamento)
                  : item.localidad.departamento,
                <IconCity />,
              ]
            : [item.node.name, ra.kindStreet, ra.streetHint, <IconStreet />];
    return (
      <>
        <span className={styles.itemIcon}>{icono}</span>
        <span className={styles.itemBody}>
          <span className={styles.itemTitle}>{titulo}</span>
          <span className={styles.itemDetail}>{detalle}</span>
        </span>
        <span className={styles.kind}>{tipo}</span>
      </>
    );
  }

  // Sin `role === "stop"` el rótulo no tiene género que concordar: las paradas tienen frases propias.
  const etiqueta = role === "stop" ? ra.stopLabel(index + 1) : ra.roleLabel(role);
  const idBase = role === "stop" ? `stop-${slotKey}` : role;
  const listId = `${idBase}-suggestions`;
  // Mientras se está marcando en el mapa el botón es la mira, aunque ya haya un
  // lugar puesto: es la forma de cancelar.
  const conBorrar = role === "stop" || (node != null && !isPicking);
  const clearTitle = role === "stop" ? ra.removeStop(index + 1) : ra.clearRole(etiqueta);

  return (
    <>
      <div className={[styles.row, styles[role]].join(" ")}>
        <span className={styles.mark} aria-hidden="true">
          {role === "stop" ? index + 1 : null}
        </span>
        <label className={styles.label} htmlFor={`${idBase}-input`}>
          {role === "origin"
            ? ra.originLabel
            : role === "destination"
              ? ra.destinationLabel
              : etiqueta}
        </label>
        <input
          ref={inputRef}
          id={`${idBase}-input`}
          className={styles.input}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          disabled={busy}
          onChange={(e) => {
            setResult(null);
            setEditingText(e.target.value);
            setOpen(Boolean(e.target.value.trim()));
            setActiveIndex(-1);
          }}
          onFocus={() => {
            if (value.trim()) setOpen(true);
          }}
          onBlur={() => {
            // Delay corto: si el blur vino de tocar un item de la lista, el
            // click ya alcanzo a procesar la eleccion antes de que esto cierre.
            blurTimeout.current = window.setTimeout(() => setOpen(false), 120);
          }}
          onKeyDown={(e) => {
            if (!open || items.length === 0) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIndex((i) => Math.min(items.length - 1, i + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex((i) => Math.max(0, i - 1));
            } else if (e.key === "Enter") {
              e.preventDefault();
              chooseItem(items[activeIndex >= 0 ? activeIndex : 0]);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
        />
        {open && (
          <ul className={styles.list} id={listId} role="listbox" aria-label={ra.suggestions}>
            {items.length === 0 ? (
              <li className={[styles.item, styles.itemEmpty].join(" ")}>{ra.keepTyping}</li>
            ) : (
              items.map((item, i) => (
                <li
                  key={itemKey(item)}
                  role="option"
                  aria-selected={i === activeIndex}
                  className={[styles.item, i === activeIndex ? styles.itemActive : ""].join(" ")}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (blurTimeout.current) window.clearTimeout(blurTimeout.current);
                    chooseItem(item);
                  }}
                >
                  {itemContent(item)}
                </li>
              ))
            )}
          </ul>
        )}
        {conBorrar && (
          <button
            type="button"
            className={styles.iconBtn}
            title={clearTitle}
            onClick={() => clearNode()}
          >
            <IconClose size={16} />
            <span className="sr-only">{clearTitle}</span>
          </button>
        )}
        {/* El estado apretado cambia de forma (chincheta -> mira) y de texto,
            no solo de color: tiene que leerse igual con daltonismo o con el
            brillo al mínimo. */}
        {onPickTarget && !conBorrar && (
          <button
            type="button"
            className={[styles.iconBtn, isPicking ? styles.pinActive : ""].join(" ")}
            aria-pressed={isPicking}
            title={isPicking ? ra.pickOnMapActive(etiqueta) : ra.pickOnMap(etiqueta)}
            onClick={onPickTarget}
          >
            {isPicking ? <IconCrosshair /> : <IconPin />}
            <span className="sr-only">
              {isPicking ? ra.pickOnMapActiveSr(etiqueta) : ra.pickOnMap(etiqueta)}
            </span>
          </button>
        )}
      </div>
      {result && (
        <p
          role="status"
          className={[
            styles.result,
            result.kind === "warn" ? styles.resultWarn : "",
            result.kind === "error" ? styles.resultError : "",
          ].join(" ")}
        >
          {result.text}
        </p>
      )}
    </>
  );
}
