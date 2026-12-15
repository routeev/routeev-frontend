import { GarlandArt, GorroArt, PinoArt, RegaloArt } from "./navidadArt";
import { useSeason } from "./season";
import styles from "./NavidadDecor.module.css";

// Cada adorno devuelve null fuera de temporada, así que montarlos no cuesta
// nada el resto del año. Ninguno va sobre el mapa, el panel de viaje ni la
// navegación en vivo: solo en páginas públicas y en estados vacíos. Mismos
// lugares que usó Halloween.

/**
 * Guirnalda enchufada colgando arriba del hero de la landing. Va como hijo de
 * una sección con position: relative y overflow: hidden; el contenido que
 * viene después queda por encima. `belowHeader` la baja por debajo de un
 * header que vive dentro de la misma sección (la bienvenida).
 */
export function HeroLights({ belowHeader = false }: { belowHeader?: boolean }) {
  if (!useSeason()) return null;
  return (
    <div
      className={[styles.lights, belowHeader ? styles.belowHeader : ""].join(" ")}
      aria-hidden="true"
    >
      <GarlandArt className={styles.garland} bulbClassName={styles.bulb} />
    </div>
  );
}

/** Lo mismo para el login, debajo del header y por detrás de la tarjeta. */
export function LoginLights() {
  if (!useSeason()) return null;
  return (
    <div className={styles.loginLights} aria-hidden="true">
      <GarlandArt className={styles.garland} bulbClassName={styles.bulb} />
    </div>
  );
}

/** Gorrito apoyado en la esquina del logo, por fuera del trazo. El link necesita position: relative. */
export function Gorro() {
  if (!useSeason()) return null;
  return <GorroArt className={styles.gorro} />;
}

/** Reemplaza al ícono neutro de un estado vacío. */
export function Pino({ size = 112 }: { size?: number }) {
  if (!useSeason()) return null;
  return <PinoArt size={size} className={styles.pino} />;
}

/** Estado vacío de los filtros de estaciones. */
export function Regalo() {
  if (!useSeason()) return null;
  return <RegaloArt width={84} className={styles.regalo} />;
}
