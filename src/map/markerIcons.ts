import L from "leaflet";
import type { EstadoEstacion } from "../api/graph";
import styles from "./markers.module.css";

const BOLT_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.2 2 4.5 13.4h6.1L10.2 22l8.9-11.6h-6.3L13.2 2Z"/></svg>';
const CAR_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.6 15.4h12.8v2.3a.9.9 0 0 1-.9.9h-1.3a.9.9 0 0 1-.9-.9v-.6H8.7v.6a.9.9 0 0 1-.9.9H6.5a.9.9 0 0 1-.9-.9v-2.3Z"/><path d="M4.9 10.6 6.4 6.4a1.7 1.7 0 0 1 1.6-1.1h8a1.7 1.7 0 0 1 1.6 1.1l1.5 4.2a2 2 0 0 1 .1.7v3.3a.8.8 0 0 1-.8.8H5.6a.8.8 0 0 1-.8-.8v-3.3a2 2 0 0 1 .1-.7Z"/><circle cx="8.1" cy="12.8" r="1.05" fill="#0a0e13"/><circle cx="15.9" cy="12.8" r="1.05" fill="#0a0e13"/></svg>';
// Silueta de cámara (cuerpo + visor + lente), mismo criterio que BOLT_SVG/
// CAR_SVG/FLAG_SVG de arriba: un ícono vectorial propio, no un emoji, para
// que se vea igual en cualquier plataforma.
export const RADAR_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="8" width="12.5" height="9" rx="1.6"/><path d="M16 11.3 20.6 8.4a.85.85 0 0 1 1.3.72v7.76a.85.85 0 0 1-1.3.72L16 14.7Z"/><circle cx="9.75" cy="12.5" r="2.5" fill="#fff"/></svg>';

/**
 * Las tres formas del recorrido, iguales en el mapa y en la lista del viaje:
 * aro la salida, cuadrado numerado la carga y rombo el destino. Se distinguen
 * por la forma y no solo por el color.
 */
export function originIcon(): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div class="${styles.originMarker}"></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

/** Parada intermedia: un círculo con su número, distinto del origen (target) y del destino (pin). */
export function stopIcon(n: number): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div class="${styles.stopMarker}">${n}</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}

export function destinationIcon(): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div class="${styles.dest}"></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -10],
  });
}

/**
 * Parada de carga del plan, con el número que lleva en la lista. La misma
 * estación puede tocar dos veces (ida y vuelta): lleva los dos números.
 */
export function chargeStopIcon(numeros: number[]): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div class="${styles.stationHit}"><div class="${styles.chargeStop}">${numeros.join(", ")}</div></div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -13],
  });
}

/** "Estás acá": pulso azul en la ubicacion real del usuario al abrir /app. */
export function myLocationIcon(): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div class="${styles.liveMarker}"><div class="${styles.livePulse}"></div><div class="${styles.liveDot}"></div></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

/**
 * El area clickeable/tocable de un DivIcon de Leaflet es EXACTAMENTE
 * iconSize -- con el circulo visual de 24x24 a secas, un toque real (no un
 * click de mouse, mucho mas preciso) facilmente cae al lado y no selecciona
 * nada. .stationHit agranda el area tocable a 40x40 sin agrandar el
 * circulo, que sigue viendose igual de chico (centrado adentro, invisible
 * el resto del wrapper) -- mismo criterio que ya se uso para los botones
 * chicos en mobile (ver button.small en base.css).
 */
/**
 * Pin de estación (sistema: «Pin de estación», forma + insignia).
 *
 * - La red se lee en la FORMA, no en el color: círculo claro para UTE,
 *   cuadrado oscuro (los mismos neutros, invertidos) para los operadores
 *   privados (con qué app se paga y cuánto sale cambia según de quién es el
 *   cargador). Los dos usan solo los neutros del pin (--pin / --on-pin): el
 *   naranja queda para avisos y el verde para la marca y «disponible», que
 *   antes se confundían con «es de UTE» / «es privada».
 * - El estado en vivo va en una insignia chica, y SOLO cuando hay dato: sin
 *   estado (o «desconocido») no se dibuja nada, igual que el chip de la
 *   ficha. El texto del estado está en la ficha; la insignia repite el tono
 *   y además cambia de forma (punto, anillo, cruz) para no depender del color.
 */
const BADGE_CLASS: Partial<Record<EstadoEstacion, string>> = {
  disponible: styles.badgeDisponible,
  ocupado: styles.badgeOcupado,
  fuera_de_servicio: styles.badgeFuera,
};

export function stationIcon(privada = false, estado: EstadoEstacion | null = null): L.DivIcon {
  const clase = privada ? `${styles.station} ${styles.stationPrivada}` : styles.station;
  const badgeClass = estado ? BADGE_CLASS[estado] : undefined;
  const badge = badgeClass
    ? `<span class="${styles.badge} ${badgeClass}" aria-hidden="true"></span>`
    : "";
  return L.divIcon({
    className: "",
    html: `<div class="${styles.stationHit}"><div class="${clase}">${BOLT_SVG}${badge}</div></div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -13],
  });
}

export function tollIcon(): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div class="${styles.toll}">$</div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -8],
  });
}

/**
 * Radar fijo del recorrido: la cámara y, al lado, la velocidad máxima.
 *
 * `compacto` deja solo la cámara: de lejos los números se pisan entre sí (en
 * Montevideo hay varios radares por kilómetro). Sin dato de la máxima va
 * siempre la cámara sola: no se escribe un número que no sabemos.
 */
export function radarIcon(maxspeedKmh: number | null = null, compacto = false): L.DivIcon {
  const conNumero = maxspeedKmh != null && !compacto;
  const numero = conNumero ? `<span class="${styles.radarMax}">${maxspeedKmh}</span>` : "";
  const ancho = conNumero ? 62 : 36;
  return L.divIcon({
    className: "",
    html: `<div class="${styles.stationHit}"><div class="${styles.radar}">${RADAR_SVG}${numero}</div></div>`,
    iconSize: [ancho, 36],
    iconAnchor: [ancho / 2, 18],
    popupAnchor: [0, -12],
  });
}

export function liveLocationIcon(): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div class="${styles.liveMarker}"><div class="${styles.livePulse}"></div><div class="${styles.liveDot}"></div><div class="${styles.liveCar}">${CAR_SVG}</div></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}
