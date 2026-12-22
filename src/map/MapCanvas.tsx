import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef, useState } from "react";
import { MapContainer, Marker, useMap, ZoomControl } from "react-leaflet";
import { useTranslation } from "../i18n/LanguageProvider";
import { BasemapLayer } from "./BasemapLayer";
import { ClickToPick } from "./layers/ClickToPick";
import { LiveTripMarker } from "./layers/LiveTripMarker";
import { OriginDestinationMarkers } from "./layers/OriginDestinationMarkers";
import { RouteLayers } from "./layers/RouteLayers";
import { StationsLayer } from "./layers/StationsLayer";
import { AUTO_LOCATE_ZOOM, ENCUADRE } from "./mapConstants";
import { myLocationIcon } from "./markerIcons";
import { getCurrentPositionWithFallback } from "./useGeolocation";
import { useMapStore } from "./mapStore";

/**
 * Encuadre inicial: el país entero.
 *
 * Antes el mapa abría en Montevideo a zoom 13 y era GraphLayer el que, al
 * llegar el grafo, hacía fitBounds a Uruguay. Al sacar esa capa el encuadre
 * se quedaba en la capital, así que se repone acá — que además es donde
 * corresponde, porque es una decisión de la vista y no de una capa de datos.
 *
 * Los números son el `meta.outer_bbox_regional` del propio grafo semilla
 * (routeev-api/data/seed_graph.json), o sea la misma extensión que el mapa
 * mostraba antes.
 */
const URUGUAY_BOUNDS: [[number, number], [number, number]] = [
  [-35.05, -58.45],
  [-30.05, -53.1],
];

/**
 * Hasta dónde se puede arrastrar el mapa: Uruguay y los dos corredores de afuera
 * (Buenos Aires al oeste, Florianópolis al noreste), con margen, pero no para
 * perderse en el océano o en otro continente, donde la app no tiene nada que
 * mostrar. Antes terminaba en -50,5 de longitud y Florianópolis (-48,5) quedaba
 * afuera: el viaje no se podía encuadrar entero.
 */
const LIMITE_ARRASTRE = L.latLngBounds([-37.5, -61], [-26, -46.5]);

/**
 * El zoom mínimo coherente: un nivel menos que el que encuadra Uruguay entero
 * en esta pantalla. Depende del tamaño (en un celular el país necesita alejarse
 * más que en un monitor), así que se calcula al montar y se recalcula al
 * cambiar el tamaño de la ventana, en vez de fijar un número para todos.
 */
function LimiteDeZoom() {
  const map = useMap();
  useEffect(() => {
    function ajustar() {
      map.setMinZoom(Math.max(4, map.getBoundsZoom(URUGUAY_BOUNDS) - 1));
    }
    ajustar();
    map.on("resize", ajustar);
    return () => {
      map.off("resize", ajustar);
    };
  }, [map]);
  return null;
}

// El mapa cambia de tamaño real cuando la hoja inferior del panel (ver
// useBottomSheet y .mainArea en MapPage.module.css) cambia de altura en
// pantalla angosta: el mapa termina donde ella empieza, no queda tapado
// por detrás. Sin este reencuadre el recorrido calculado podía quedar cortado
// o descentrado dentro del espacio nuevo -- se llama tanto al terminar de
// calcular como en cada resize del contenedor (ver CaptureMap abajo).
function refitToRoute(map: L.Map) {
  const result = useMapStore.getState().lastResult;
  if (!result?.astar.found) return;
  const bounds = L.polyline(result.astar.route_coords).getBounds();
  map.fitBounds(bounds, { ...ENCUADRE, animate: false });
}

interface CaptureMapProps {
  onLocateFail: (msg: string) => void;
}

function CaptureMap({ onLocateFail }: CaptureMapProps) {
  const { t } = useTranslation();
  const mc = t.map.mapCanvas;
  const map = useMap();
  const [myPosition, setMyPosition] = useState<[number, number] | null>(null);
  // MapCanvas pasa un `(msg) => onMapError(msg, "warn")` inline como
  // onLocateFail: una funcion nueva en CADA render de MapPage/MapCanvas
  // (ninguno de los dos memoiza). Si el efecto de auto-locate de abajo
  // dependiera de ese valor directamente, un solo fallo de geolocalizacion
  // dispara onLocateFail -> setMapBanner en MapPage -> re-render -> nueva
  // identidad de onLocateFail -> el efecto se vuelve a correr -> nuevo
  // intento de geolocalizacion -> nuevo fallo -> bucle infinito (medido:
  // ~1700 pedidos de ubicacion en el tiempo de un solo click). El ref
  // siempre apunta a la version mas nueva sin forzar al efecto a
  // re-ejecutarse por eso.
  const onLocateFailRef = useRef(onLocateFail);
  // La asignacion va en un efecto sin lista de dependencias (corre despues de
  // CADA commit) y no suelta en el cuerpo del componente: escribir un ref
  // durante el render rompe la pureza que React necesita para poder descartar
  // o repetir un render. Queda declarado primero a proposito -- los efectos
  // corren en orden de declaracion, asi que el ref ya apunta a la version
  // buena antes de que arranque el auto-locate de abajo.
  useEffect(() => {
    onLocateFailRef.current = onLocateFail;
  });

  useEffect(() => {
    // Use the store setter via getState inside the effect to avoid
    // subscribing this component to the whole store and creating
    // potential render-effect loops when the setter identity changes.
    const { setLeafletMap } = useMapStore.getState();
    setLeafletMap(map);
    return () => useMapStore.getState().setLeafletMap(null);
    // Intentionally depend only on `map` — the setter is read directly
    // from the store to avoid re-running if selector returns a new ref.
  }, [map]);

  useEffect(() => {
    // Centra el mapa en la ubicacion real del usuario apenas abre /app, en
    // vez de arrancar siempre en Montevideo -- a diferencia del boton "Usar
    // mi ubicacion" (useGeolocation.ts), esto NO fija origen ni mueve el
    // pickMode: es solo la vista inicial. Si falla (permiso denegado, sin
    // GPS/ubicacion del dispositivo, etc.) se queda con la vista por
    // defecto -- pero SI avisa por que, con el mismo banner que usa
    // ClickToPick (variant "warn", no bloquea nada): en la practica el caso
    // mas comun es el permiso del navegador nunca llega a preguntarse
    // porque la ubicacion esta apagada a nivel sistema operativo, y sin
    // este aviso no hay forma de que el usuario se entere de que existe
    // ese paso a revisar.
    if (!navigator.geolocation) return;
    let cancelled = false;

    const guardarPosicion = (pos: GeolocationPosition) => {
      if (cancelled) return;
      const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
      setMyPosition(coords);
      // Tambien al store, no solo al estado local: es lo que le permite a
      // StationDetailPanel volver a centrar aca al salir del detalle de
      // una estacion, sin que ese componente tenga que ser descendiente
      // de CaptureMap.
      useMapStore.getState().setMyPosition(coords);
    };

    // Primer fix: el mismo camino de siempre (con su fallback sin GPS) y
    // ademas centra la camara -- una sola vez, al abrir /app.
    getCurrentPositionWithFallback(
      (pos) => {
        if (cancelled) return;
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        // El GPS puede tardar bastante en resolver (varios segundos no es
        // raro) -- si para cuando esto llega la persona ya fijó un origen/
        // destino o ya calculó una ruta, mover la cámara acá se la pisa de
        // golpe.
        const state = useMapStore.getState();
        if (!state.lastResult && state.originNode == null && state.destinationNode == null) {
          map.setView(coords, AUTO_LOCATE_ZOOM);
        }
        guardarPosicion(pos);
      },
      (err) => {
        if (cancelled) return;
        // Mismo nivel de detalle que ERROR_MESSAGES en useGeolocation.ts (el
        // boton "Usar mi ubicacion"): el mensaje generico de antes ("no
        // diste permiso...") no le daba a nadie un paso concreto para
        // arreglarlo. PERMISSION_DENIED en el navegador casi siempre es una
        // decision YA GUARDADA de una vez anterior (por eso nunca vuelve a
        // preguntar) -- el candado en la barra de direcciones es el unico
        // lugar para revertirla.
        const reason =
          err.code === err.PERMISSION_DENIED
            ? mc.reasonPermissionDenied
            : mc.reasonUnableToDetermine;
        onLocateFailRef.current(mc.locateFailed(reason));
      }
    );

    // Del segundo fix en adelante: un watch en segundo plano, solo para que
    // el punto "estás acá" se siga moviendo solo mientras se mira el mapa
    // sin un viaje en curso (eso ya lo cubre watchPosition en
    // useLiveTrip.ts, con su propia config de alta precisión). Antes esto
    // no existía -- el punto quedaba clavado donde estaba al abrir /app
    // hasta recargar la página, que es exactamente el reporte real.
    //
    // enableHighAccuracy en false a propósito, distinto del primer fix: es
    // un punto de referencia en el mapa de planificación, no una guía de
    // manejo -- no hace falta gastar el chip GPS a pleno todo el rato que
    // la pantalla esté abierta. Nunca toca la cámara (sería sacarle el
    // control del mapa a quien lo está mirando) ni el banner de error del
    // primer intento: si el watch falla, el punto simplemente se queda
    // donde estaba la última vez que se supo, en silencio.
    const watchId = navigator.geolocation.watchPosition(guardarPosicion, () => {}, {
      enableHighAccuracy: false,
      maximumAge: 15000,
      timeout: 20000,
    });

    return () => {
      cancelled = true;
      navigator.geolocation.clearWatch(watchId);
    };
    // Solo [map]: ver el comentario de onLocateFailRef arriba.
  }, [map]);

  useEffect(() => {
    // Leaflet mide su contenedor una sola vez al montar y no vuelve a
    // hacerlo solo porque el layout de alrededor cambie de tamaño (p. ej. la
    // hoja inferior del panel se expande/colapsa en mobile): sin este aviso
    // explícito, el mapa queda con el tamaño viejo cacheado y los tiles se
    // ven cortados/desplazados hasta el próximo resize real de la ventana.
    const container = map.getContainer();
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
      // El resize puede venir de la hoja inferior del panel cambiando de altura
      // (ver MapPage.module.css): reencuadra el recorrido calculado al
      // espacio nuevo en vez de dejarlo donde haya quedado la camara.
      refitToRoute(map);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);

  const hasResult = useMapStore((s) => s.lastResult != null);
  useEffect(() => {
    // El sidebar ("Tu viaje") pasa a display:none apenas hay un resultado
    // calculado (ver MapPage.tsx/.sidebarReplaced), asi que .mapWrap crece
    // de golpe en pantalla angosta. Medido: el ResizeObserver de arriba no
    // siempre lo agarra a tiempo con un cambio asi de brusco -- quedaban
    // tiles cargados solo para el tamaño chico de antes, con el resto del
    // mapa en blanco hasta el proximo resize real de la ventana.
    map.invalidateSize();
    refitToRoute(map);
  }, [map, hasResult]);

  if (!myPosition) return null;
  return (
    <Marker position={myPosition} icon={myLocationIcon()} zIndexOffset={400} interactive={false} />
  );
}

interface MapCanvasProps {
  liveTripPosition: [number, number] | null;
  onMapError: (msg: string | null, severity?: "error" | "warn") => void;
}

export function MapCanvas({ liveTripPosition, onMapError }: MapCanvasProps) {
  const { t } = useTranslation();
  const mc = t.map.mapCanvas;
  return (
    <MapContainer
      bounds={URUGUAY_BOUNDS}
      preferCanvas
      // El control de zoom por defecto de Leaflet va arriba a la IZQUIERDA, y
      // ahí es exactamente donde vive el panel "Tu viaje" (372px desde el
      // borde izquierdo, ver MapPage.module.css) -- quedaba tapado por el
      // panel o pintando encima de él, según qué caja ganara el z-index.
      // Arriba a la derecha no compite con nada: el dashboard del viaje está
      // anclado abajo.
      zoomControl={false}
      // Antes lo fijaba el TileLayer (los PNG de CARTO llegaban hasta z19).
      // El basemap de ahora es vectorial y no declara maximo, y sin este
      // tope Leaflet deja acercarse indefinidamente: el estilo se queda sin
      // detalle que mostrar y el mapa pasa a ser un plano gigante y vacio.
      maxZoom={19}
      // Ver LIMITE_ARRASTRE y LimiteDeZoom: viscosidad 1 = el borde frena en
      // seco, en vez de dejar pasar y rebotar.
      maxBounds={LIMITE_ARRASTRE}
      maxBoundsViscosity={1}
      style={{ height: "100%", width: "100%" }}
    >
      <LimiteDeZoom />
      <ZoomControl position="topright" zoomInTitle={mc.zoomIn} zoomOutTitle={mc.zoomOut} />
      <CaptureMap onLocateFail={(msg) => onMapError(msg, "warn")} />
      <BasemapLayer />
      <StationsLayer />
      <OriginDestinationMarkers />
      <RouteLayers />
      <LiveTripMarker position={liveTripPosition} />
      <ClickToPick onError={onMapError} />
    </MapContainer>
  );
}
