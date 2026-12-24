import { apiFetch } from "./client";
import type { NodeId } from "./graph";
import type { TarifaRecarga } from "./showroom";

export interface PeajePunto {
  lat: number;
  lon: number;
  monto_uyu: number | null;
  /**
   * Nombre de la barrera ("Ruta Interbalnearia - Pando (km 32.4)"). Presente
   * en los cálculos hechos con `POST /api/route/plan`, que detecta el peaje
   * sobre la geometría real y sabe cuál es. Ausente en los viejos, que solo
   * marcaban el punto medio de un tramo con `toll=yes`.
   */
  nombre?: string;
}

/**
 * Un radar de velocidad fijo que la ruta cruza (ver app/radares.py:
 * a_puntos). Mismo shape que PeajePunto, sin monto -- un radar no cobra
 * nada, solo avisa.
 */
export interface RadarPunto {
  lat: number;
  lon: number;
  maxspeed_kmh: number | null;
  nombre: string;
}

export interface RouteBreakdown {
  energia_kwh: number;
  tiempo_min: number;
  trafico_min: number;
  recarga_min: number;
  peaje: number;
  peaje_uyu: number;
  peajes_puntos?: PeajePunto[];
  // Igual que peajes_puntos: ausente en respuestas de un backend viejo o en
  // replays del historial guardados antes de esta versión.
  radares_puntos?: RadarPunto[];
  // OJO semántica: cuando costo_uyu_recargas está presente (backend nuevo),
  // esto es SOLO la energía cargada en casa.
  costo_uyu_energia: number;
  costo_uyu_total: number;
  // Todo lo de abajo es opcional: el backend viejo en producción no lo manda,
  // y los replays del historial guardados antes de esta versión tampoco.
  energia_casa_kwh?: number;
  energia_recargada_kwh?: number;
  costo_uyu_recargas?: number;
  // Recargas en operadores sin tarifario publicado: quedan FUERA del total.
  recargas_sin_tarifa?: number;
  /**
   * Tramos donde Valhalla marcó peaje y no se pudo identificar la barrera: el
   * total de peajes está INCOMPLETO, no en cero. Mismo criterio que
   * `recargas_sin_tarifa`.
   */
  peajes_sin_tarifa?: number;
  /**
   * Solo en viajes a Argentina o Brasil: el total (que sigue en pesos uruguayos) en
   * la moneda de allá, con la cotización del BCU y su fecha. null = sin cotización
   * vigente. Ausente en un viaje de Uruguay.
   */
  costo_otra_moneda?: CostoOtraMoneda | null;
  // Alineado 1 a 1 con `recharges` (mismo orden); trae node_id por si los
  // largos no coinciden y hay que caer a matchear por estación.
  recargas_costos?: ({ node_id: string } & TarifaRecarga)[];
  // Idem, 1 a 1 con `recharges`: comercios a pie desde cada parada, para
  // aprovechar el rato de carga. Lista vacía si no hay dato para esa
  // estación; el campo entero puede faltar en un backend viejo o un replay.
  recargas_pois?: EstacionPoi[][];
  // Idem, 1 a 1 con `recharges`: los avisos de cada parada PARA ESE AUTO, como
  // códigos (hoy "equipo_30kw"). El texto lo pone la interfaz y un código que no
  // conoce se ignora. El campo entero puede faltar en un backend viejo o un replay.
  recargas_avisos?: string[][];
}

export interface EstacionPoi {
  nombre: string;
  categoria: "cafe_kiosco" | "bano" | "farmacia" | "comida_rapida" | "comida" | "compras";
  // Minutos de parada a partir de los cuales tiene sentido (un café siempre;
  // un restaurante recién pasados ~35 min).
  util_desde_min: number;
  // true si `util_desde_min` entra en la duración de ESTA parada. El backend
  // no filtra por esto -- saber que a la vuelta hay dónde almorzar sirve
  // aunque esta parada sea corta.
  entra_en_la_parada: boolean;
  lat: number;
  lon: number;
  dist_m: number;
}

export interface CostoOtraMoneda {
  moneda: "ARS" | "BRL";
  monto: number;
  uyu_por_unidad: number;
  /** AAAA-MM-DD */
  fecha: string;
  tipo: string | null;
  fuente: string | null;
  fuente_url: string | null;
}

/** De dónde sale una estación de afuera (Open Charge Map u OpenStreetMap), que hay que mostrar. */
export interface FuenteDeAfuera {
  pais: "AR" | "BR";
  verificada: boolean;
  fuente: string | null;
  fuente_url: string | null;
  atribucion: string | null;
}

export interface Recharge {
  node_id: NodeId;
  added_kwh: number;
  time_min: number;
  station_name: string;
  // Solo presente cuando este resultado vino de planRoute() (v2, ver
  // toCompareRoutesResult mas abajo). Un resultado viejo, guardado en el
  // historial ANTES de esta version y reproducido con "Ver" (replay), no
  // los tiene -- useLiveTrip.ts cae a su alternativa (route/node_coords)
  // cuando faltan, asi que "Iniciar viaje" sobre un replay viejo sigue
  // funcionando igual que siempre.
  lat?: number;
  lon?: number;
  /** Solo en una parada de Argentina o Brasil. */
  afuera?: FuenteDeAfuera;
  /**
   * Con qué carga ESTE auto en la parada, que puede no ser lo principal de la
   * estación. Ausente en los viajes guardados antes del 23/12/2026.
   */
  en_uso?: {
    /** null: el conector no se conoce. */
    conector: string | null;
    /** Lo máximo que recibe el auto. null: la estación no informa su potencia. */
    potencia_kw: number | null;
  };
}

export interface RouteResult {
  found: boolean;
  route_coords: [number, number][];
  route: NodeId[];
  node_coords: [number, number][];
  breakdown: RouteBreakdown;
  recharges: Recharge[];
}

export interface RouteBattery {
  llegada_kwh: number | null;
  llegada_pct: number | null;
  margen_pct: number;
  // false: ni agregando recargas se pudo respetar el margen pedido -- la ruta
  // devuelta es la mejor SIN margen y hay que mostrar la advertencia.
  margen_alcanzado: boolean;
  // La reserva que la busqueda exigio DE VERDAD. Opcional: ausente en
  // respuestas guardadas por versiones viejas (replay del historial).
  //
  // Hace falta para poder explicar por que un viaje no da: sin esto la pantalla
  // ve margen_pct = 10 y una ruta descartada por una reserva que en realidad
  // equivalia al 22%, porque el cargador del destino estaba a 40 km.
  reserva?: RouteReserva;
}

export interface RouteReserva {
  kwh: number;
  // La reserva como % de la capacidad. Puede ser MAYOR que margen_pct.
  pct: number;
  // "margen": el colchon de siempre.
  // "cargador_destino": subio para poder alcanzar un cargador al llegar.
  motivo: "margen" | "cargador_destino";
}

/**
 * Estacion de carga con su distancia a un punto por el que se pregunto.
 * Ver app/estaciones.py: estacion_a_dict.
 */
export interface EstacionCercana {
  node_id: NodeId;
  nombre: string;
  direccion: string | null;
  departamento: string | null;
  ciudad: string | null;
  operador: string | null;
  potencia_kw: number | null;
  lat: number;
  lon: number;
  // EN LINEA RECTA, no por calle: la pantalla tiene que decirlo asi. Mostrar
  // "a 12 km" cuando por calle son 17 es exactamente el numero de mas que hace
  // que alguien se quede sin bateria confiando en la app.
  distancia_km_recta: number;
}

/**
 * El cargador mas cercano al destino, cuando se pidio la ruta declarando que
 * alla no hay donde enchufar. Es EstacionCercana mas por que importa.
 */
export interface CargadorDestino extends EstacionCercana {
  // Energia estimada para llegar hasta el, con el factor de seguridad aplicado.
  energia_estimada_kwh: number;
  // true si la reserva efectivamente subio para poder alcanzarlo.
  cubierto_por_la_reserva: boolean;
  // true si esta tan lejos que cubrirlo pediria media bateria: se informa, pero
  // la reserva no lo intenta. Ahi el problema no es el margen, es que no hay
  // infraestructura, y corresponde decirlo.
  demasiado_lejos: boolean;
}

/**
 * El respaldo de una parada: a que OTRO cargador se llegaria si el de esa
 * parada no funciona. Mismo shape que el cargador del destino, porque es la
 * misma pregunta hecha en otro momento del viaje, mas la distancia POR RUTA
 * (la API la saca de la matriz estacion<->estacion). Una API vieja, o una
 * estacion que la matriz todavia no tiene, solo trae la recta.
 */
export interface CargadorRespaldo extends CargadorDestino {
  distancia_km_ruta?: number;
  minutos_ruta?: number | null;
}

export interface RespaldoParada {
  node_id: string;
  estacion: string;
  // null cuando el backend no supo calcularlo (o es una respuesta vieja).
  respaldo?: CargadorRespaldo | null;
}

export interface CompareRoutesResult {
  origin: { name: string };
  destination: { name: string };
  // Ausente en respuestas guardadas por versiones viejas (replay del historial).
  bateria?: RouteBattery;
  // Con dato solo cuando se pidio con cargador_en_destino: false.
  cargador_destino?: CargadorDestino | null;
  // Si el plan garantiza que a cada parada se llega con bateria para alcanzar
  // otro cargador en caso de que ese no funcione. Opcional: una API vieja no lo
  // manda y la interfaz simplemente no muestra la seccion.
  respaldo_paradas?: {
    cubierto: boolean;
    paradas: RespaldoParada[];
  };
  // Con qué prioridad se calculó ESTA ruta (la que devolvió la API, no la que
  // esté elegida ahora en el formulario). Ausente en un replay del historial:
  // el plan guardado no la trae, y ahí no se muestra.
  modo?: RouteModo;
  // Con qué conector del auto se calculó ("ccs2", "gbt" o "gbt_con_adaptador"). Ausente
  // contra una API vieja y en un replay del historial: ahí no se muestra nada de él.
  conector?: string;
  // Si se calculó contando con que lleva un cable Tipo 2. false = no se usaron los
  // postes sin cable. Ausente contra una API vieja y en un replay del historial.
  cable_tipo2?: boolean;
  // El consumo propio con que se calculó ESTA ruta (kWh/km), si se puso uno
  // para el viaje. Ausente cuando se usó el del auto, y en un replay del
  // historial.
  consumo_propio_kwh_km?: number;
  // El clima del pronóstico que entró en el consumo del cálculo (ver Clima).
  // Ausente contra una API vieja y en un replay del historial.
  clima?: Clima;
  dijkstra: RouteResult | null;
  astar: RouteResult;
}

// -- v2, Fase 4 de la migracion a Valhalla (POST /api/route/plan) ----------
//
// Convive con compareRoutes: no lo reemplaza todavia. origen/destino pasan a
// ser coordenadas (ver VALHALLA.md §9) en vez de ids del grafo propio -- por
// eso toCompareRoutesResult existe: adapta la respuesta nueva a la MISMA
// forma que ya consume toda la interfaz (StationsLayer, TripDashboard,
// tripStats, useLiveTrip), para no tener que tocar ninguno de esos archivos.

// "eficiente" (default): el algoritmo tambien pesa el ahorro de bateria, no
// solo el tiempo -- puede preferir una estacion mas lenta si queda mas
// cerca. "rapido": ese peso pasa a 0, dispuesto a gastar mas bateria (nunca
// por debajo del margen pedido) con tal de llegar antes -- por ejemplo,
// desviarse a un cargador mas potente aunque quede mas lejos -- y ademas
// evita (sin bloquear) las estaciones con un reporte reciente de la
// comunidad de "no funciona". "economico": mismo peso que "eficiente" en
// el manejo, mas un desincentivo por el costo REAL en pesos de cada
// recarga (no solo los kWh) -- ahorrar bateria no es lo mismo que ahorrar
// plata.
export type RouteModo = "eficiente" | "rapido" | "economico";

export interface RoutePlanPayload {
  origen: { lat: number; lon: number };
  destino: { lat: number; lon: number };
  vehicle_id: number;
  start_battery_kwh?: number;
  /**
   * Consumo propio para este viaje, en kWh/km: pisa el del auto en el cálculo
   * y en el viaje que se guarde, sin tocar la ficha. Solo se manda si la
   * persona lo completó.
   */
  consumo_kwh_km?: number;
  cargador_en_destino?: boolean;
  modo?: RouteModo;
  comparar?: boolean;
  /** false para calcular sin el clima. La API lo aplica por defecto. */
  clima?: boolean;
}

/** Una parada de carga con la ficha completa (ver estaciones.estacion_a_dict en la API) -- lo que reemplaza a route/node_coords en v2. */
export interface ParadaV2 {
  node_id: NodeId;
  nombre: string;
  direccion: string | null;
  departamento: string | null;
  ciudad: string | null;
  operador: string | null;
  potencia_kw: number | null;
  conectores: unknown;
  /** El conector con el que carga este auto. Ausente en una API anterior al 23/12/2026. */
  conector_en_uso?: string | null;
  /** Los kW máximos que recibe este auto ahí; `potencia_kw` es la de la estación. */
  potencia_en_uso_kw?: number | null;
  lat: number;
  lon: number;
  added_kwh: number;
  time_min: number;
  // Solo en una estación de Argentina o Brasil (viajes por los corredores).
  pais?: "AR" | "BR";
  verificada?: boolean;
  fuente?: string | null;
  fuente_url?: string | null;
  atribucion?: string | null;
}

interface RouteResultV2 {
  found: boolean;
  algorithm: string;
  cost_total: number | null;
  route_coords: [number, number][];
  nodes_expanded: number;
  execution_time_ms: number;
  breakdown: RouteBreakdown;
}

/**
 * El clima sobre la ruta que la API usó para corregir el consumo (ver
 * app/clima.py en routeev-backend): pronóstico por hora de Open-Meteo para la
 * hora en que se pasa por cada punto. Con `aplicado: false` no se usó, y
 * `motivo` dice por qué ("consumo_propio", "desactivado", "sin_datos",
 * "deshabilitado").
 */
export type Clima =
  | { aplicado: false; motivo: string | null }
  | {
      aplicado: true;
      fuente: string;
      consumo_base_kwh_km: number;
      consumo_kwh_km: number;
      km: number;
      /** Promedio sobre el corredor, en km/h. Positivo = de frente, negativo = de cola. */
      viento_frente_kmh: number;
      viento_kmh: number;
      temperatura_c: number;
      temperatura_min_c: number;
      temperatura_max_c: number;
      lluvia_mm: number;
      /** Cuánto cambia el consumo por cada cosa, en % del consumo de la ficha. */
      viento_pct: number;
      temperatura_pct: number;
      total_pct: number;
    };

export interface CompareRoutesResultV2 {
  /**
   * El plan que la API guardó de esta ruta, para que `logTrip()` pueda
   * registrar el viaje después sin que nadie recalcule nada (ver
   * `POST /api/route/trip`). null cuando no hubo ruta: sin ruta no hay viaje.
   *
   * Vive 24 h. Es lo ÚNICO que hace falta guardar del cálculo: el vehículo, la
   * batería inicial, el origen y el destino los fija el plan del lado del
   * servidor, así que el cliente no puede (ni tiene por qué) reescribirlos al
   * guardar.
   */
  plan_id: string | null;
  modo?: RouteModo;
  /** Con qué consumo se calculó (kWh/km): el del auto o el propio. Opcional: una API vieja no lo manda. */
  consumo_kwh_km?: number;
  /** Con qué conector del auto se calculó ("ccs2", "gbt" o "gbt_con_adaptador"). Opcional: una API vieja no lo manda. */
  conector?: string;
  /** false si se calculó sin contar con los postes que no traen cable. Opcional: una API vieja no lo manda. */
  cable_tipo2?: boolean;
  /** El clima que entró en `consumo_kwh_km`. Opcional: una API vieja no lo manda. */
  clima?: Clima;
  bateria?: RouteBattery;
  cargador_destino?: CargadorDestino | null;
  respaldo_paradas?: { cubierto: boolean; paradas: RespaldoParada[] };
  paradas: ParadaV2[];
  astar: RouteResultV2;
  dijkstra: RouteResultV2 | null;
}

export function planRoute(payload: RoutePlanPayload): Promise<CompareRoutesResultV2> {
  return apiFetch<CompareRoutesResultV2>("/api/route/plan", { method: "POST", body: payload });
}

/**
 * Un viaje de varios tramos (POST /api/route/plan-multiple): hoy, la ida y la vuelta. Cada
 * tramo es un plan como el de planRoute(), y sale con la batería con la que llegó el anterior.
 */
export interface RoutePlanMultiplePayload extends Omit<
  RoutePlanPayload,
  "origen" | "destino" | "comparar"
> {
  /** Origen, paradas intermedias y destino, en orden (de 2 a 6). */
  puntos: { lat: number; lon: number }[];
  /** De vuelta por los mismos puntos, al revés. */
  ida_y_vuelta?: boolean;
}

/** El viaje entero, sumando los tramos que se pudieron calcular. */
export interface ResumenViaje {
  /** Se calcularon todos los tramos y todos llegaron respetando el margen. */
  completo: boolean;
  tramos_pedidos: number;
  tramos_calculados: number;
  tiempo_total_min: number;
  energia_kwh: number;
  costo_uyu_total: number;
  recargas: number;
  bateria_llegada_kwh: number | null;
  bateria_llegada_pct: number | null;
}

/**
 * El viaje de UN sentido como un solo plan: sin ida y vuelta hay uno con todos los tramos; con ella,
 * dos (la ida y la vuelta, porque entre una y otra uno se queda). Es lo que se muestra, se sigue en
 * vivo y se registra en el historial.
 */
export interface ViajeUnido {
  sentido: "viaje" | "ida" | "vuelta";
  /** Índices, en `tramos`, de los tramos que lo forman. */
  tramos: number[];
  /** Se calcularon todos los tramos de este sentido. */
  completo: boolean;
  /** Con la misma forma que la respuesta de /plan, y su propio `plan_id`. */
  plan: CompareRoutesResultV2;
}

export interface PlanMultipleResult {
  ida_y_vuelta: boolean;
  /** Cada uno con la misma forma que la respuesta de /plan. Si uno no tiene ruta, es el último. */
  tramos: CompareRoutesResultV2[];
  resumen: ResumenViaje;
  /**
   * El viaje de cada sentido, unido. Opcional: una API anterior no lo manda, y entonces la pantalla
   * muestra los tramos por separado (ver tramosDeLaRespuesta).
   */
  viajes?: ViajeUnido[];
}

export function planRouteMultiple(payload: RoutePlanMultiplePayload): Promise<PlanMultipleResult> {
  return apiFetch<PlanMultipleResult>("/api/route/plan-multiple", {
    method: "POST",
    body: payload,
  });
}

/**
 * Adapta una respuesta de planRoute() (v2) a la misma forma que devuelve
 * compareRoutes() (v1), para que el resto de la interfaz no tenga que saber
 * cual de las dos calculó la ruta. `originName`/`destinationName` van aparte
 * porque v2 no los devuelve (no hay grafo propio que los sepa de memoria):
 * el llamador ya los tiene, son el nombre que se muestra en los campos de
 * "¿Desde dónde salís?"/"¿A dónde vas?" al elegir el punto.
 *
 * `dijkstra.recharges` queda vacío a propósito: v2 solo arma la ficha
 * completa de paradas para el resultado de A* (el que se dibuja y compara),
 * no para Dijkstra -- que además, por la garantía central del motor (los dos
 * algoritmos dan el mismo óptimo), casi nunca termina siendo el resultado
 * que se muestra.
 */
export function toCompareRoutesResult(
  v2: CompareRoutesResultV2,
  originName: string,
  destinationName: string
): CompareRoutesResult {
  const recharges: Recharge[] = v2.paradas.map((p) => ({
    node_id: p.node_id,
    added_kwh: p.added_kwh,
    time_min: p.time_min,
    station_name: p.nombre,
    lat: p.lat,
    lon: p.lon,
    ...(p.potencia_en_uso_kw != null
      ? {
          en_uso: {
            conector: p.conector_en_uso ?? null,
            // Sin la potencia de la estación, la API manda la máxima del auto:
            // no es lo que va a recibir ahí, así que no se muestra.
            potencia_kw: p.potencia_kw != null ? p.potencia_en_uso_kw : null,
          },
        }
      : {}),
    ...(p.pais
      ? {
          afuera: {
            pais: p.pais,
            verificada: p.verificada ?? false,
            fuente: p.fuente ?? null,
            fuente_url: p.fuente_url ?? null,
            atribucion: p.atribucion ?? null,
          },
        }
      : {}),
  }));
  const toRouteResult = (r: RouteResultV2, withRecharges: boolean): RouteResult => ({
    found: r.found,
    route_coords: r.route_coords,
    route: [],
    node_coords: [],
    breakdown: r.breakdown,
    recharges: withRecharges ? recharges : [],
  });
  return {
    origin: { name: originName },
    destination: { name: destinationName },
    bateria: v2.bateria,
    cargador_destino: v2.cargador_destino,
    respaldo_paradas: v2.respaldo_paradas,
    modo: v2.modo,
    conector: v2.conector,
    cable_tipo2: v2.cable_tipo2,
    ...(v2.clima ? { clima: v2.clima } : {}),
    astar: toRouteResult(v2.astar, true),
    dijkstra: v2.dijkstra ? toRouteResult(v2.dijkstra, false) : null,
  };
}

/**
 * Lo que `POST /api/route/trip` necesita para guardar un viaje recorrido.
 *
 * Es corto a propósito. Todo lo que describe el VIAJE PLANEADO (vehículo,
 * batería inicial, origen, destino, geometría) ya está en el plan que la API
 * guardó al calcular la ruta: acá va solo lo que el plan no podía saber,
 * porque todavía no había pasado.
 *
 * Los dos nombres son las etiquetas que la persona ya tenía en pantalla al
 * elegir los puntos. Son sugerencias: la API las valida y, si el viaje se
 * cortó antes de llegar, descarta la del destino y nombra el lugar real.
 */
export interface TripLogPayload {
  plan_id: string;
  traveled_km: number;
  recharge_node_ids: NodeId[];
  origin_name?: string;
  destination_name?: string;
}

export interface HistoryEntry {
  id?: number;
  created_at: string;
  /**
   * Nodos del grafo semilla. Sólo los viajes de la era v1 los tienen: desde
   * `POST /api/route/trip` un punto es una coordenada y estas dos columnas
   * quedan en NULL. Las filas viejas siguen ahí y se siguen mostrando.
   */
  origin_id?: NodeId | null;
  origin_name?: string;
  destination_id?: NodeId | null;
  destination_name?: string;
  /** El dato de verdad de un punto desde la migración a coordenadas. Ausente en las filas v1. */
  origin_lat?: number | null;
  origin_lon?: number | null;
  destination_lat?: number | null;
  destination_lon?: number | null;
  /** Si el viaje llegó al destino planeado o se cortó antes. null en las filas v1, que no lo registraban. */
  arrived?: boolean | null;
  /** Qué motor calculó esta fila: null/"seed" las v1, "valhalla" las nuevas. */
  route_engine?: string | null;
  vehicle_id: number;
  start_battery_kwh?: number;
  distance_km: number | null;
  energy_kwh: number | null;
  trip_time_min: number | null;
  costo_uyu_total: number | null;
  recharge_count: number;
  // Resultado completo (astar/dijkstra) de esta ruta, guardado en su momento
  // -- "ver" un viaje pasado redibuja esto sin volver a llamar al backend
  // (ver js/map/history.js).
  result?: { astar: RouteResult; dijkstra: RouteResult | null } | null;
}

export interface MonthlyStat {
  month: string;
  trip_count: number;
  total_distance_km: number | null;
  total_energy_kwh: number | null;
  total_cost_uyu: number | null;
  total_recharges: number;
  avg_distance_km: number | null;
  avg_cost_uyu: number | null;
}

export interface VehicleStat {
  vehicle_name: string;
  trip_count: number;
  total_distance_km: number | null;
  total_energy_kwh: number | null;
  total_cost_uyu: number | null;
  cost_uyu_per_km: number | null;
  total_recharges: number;
}

/** Respuesta de `POST /api/route/trip`. */
export interface TripLogResult {
  saved: boolean;
  /** true cuando este viaje YA estaba guardado: el plan sólo se consume una vez. */
  duplicado: boolean;
  arrived: boolean;
  origen: { nombre: string; fuente: string };
  destino: { nombre: string; fuente: string; lat: number; lon: number };
  distance_km: number;
  recharge_count: number;
}

export function logTrip(payload: TripLogPayload): Promise<TripLogResult> {
  return apiFetch<TripLogResult>("/api/route/trip", { method: "POST", body: payload });
}

export function getHistory(): Promise<HistoryEntry[]> {
  return apiFetch<HistoryEntry[]>("/api/route/history");
}

/** Un viaje del historial con su resultado completo, aunque no esté entre los últimos 20 de `/history`. */
export function getHistoryEntry(id: number): Promise<HistoryEntry> {
  return apiFetch<HistoryEntry>(`/api/route/history/${id}`);
}

/**
 * Ventanas móviles hacia atrás desde ahora: "30d" son los últimos 30 días, no
 * el mes calendario (ese sigue en `/monthly-stats`).
 */
export const CONSUMPTION_PERIODS = ["24h", "7d", "30d", "365d", "todo"] as const;
export type ConsumptionPeriod = (typeof CONSUMPTION_PERIODS)[number];

/** Un viaje en la lista de `GET /api/route/consumption`: sin la polilínea (`result`). */
export interface ConsumptionTrip {
  id: number;
  created_at: string;
  vehicle_id: number;
  vehicle_name: string;
  origin_name: string | null;
  destination_name: string | null;
  arrived: boolean | null;
  distance_km: number;
  energy_kwh: number | null;
  costo_uyu_total: number | null;
  trip_time_min: number | null;
  recharge_count: number;
  start_battery_kwh: number | null;
}

/**
 * Respuesta de `GET /api/route/consumption`. Un viaje es uno hecho con
 * seguimiento en vivo; los kWh y los pesos son estimados con el consumo del
 * plan, no medidos.
 */
export interface ConsumptionSummary {
  periodo: ConsumptionPeriod;
  desde: string | null;
  hasta: string;
  totales: {
    viajes: number;
    km: number;
    kwh: number;
    costo_uyu: number;
    recargas: number;
    tiempo_min: number;
    kwh_100km: number | null;
    costo_uyu_km: number | null;
  };
  viajes: ConsumptionTrip[];
  /** true cuando el período tiene más viajes de los que trae la lista (los totales sí los cuentan todos). */
  mas_viajes: boolean;
}

export function getConsumption(periodo: ConsumptionPeriod): Promise<ConsumptionSummary> {
  return apiFetch<ConsumptionSummary>(`/api/route/consumption?periodo=${periodo}`);
}

export function getMonthlyStats(): Promise<MonthlyStat[]> {
  return apiFetch<MonthlyStat[]>("/api/route/monthly-stats");
}

export function getVehicleStats(): Promise<VehicleStat[]> {
  return apiFetch<VehicleStat[]>("/api/route/vehicle-stats");
}
