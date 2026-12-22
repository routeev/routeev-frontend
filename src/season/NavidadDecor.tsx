import { GorroArt, GuirnaldaArt, PinoArt, RegaloArt } from "./navidadArt";
import { useSeason } from "./season";
import styles from "./NavidadDecor.module.css";

// Cada adorno devuelve null fuera de temporada, así que montarlos no cuesta
// nada el resto del año. Ninguno va sobre el mapa, el panel de viaje ni la
// navegación en vivo: solo en páginas públicas y en estados vacíos. Mismos
// lugares que usó Halloween.

/** Gorrito apoyado en la esquina del logo, por fuera del trazo. El link necesita position: relative. */
export function Gorro() {
  if (!useSeason()) return null;
  return <GorroArt className={styles.gorro} />;
}

/**
 * Luces colgadas del borde del header, en todo el sitio menos en el mapa.
 * Titilan unos segundos al entrar y quedan prendidas. `hidden`: con la página
 * bajada o el menú abierto taparían el contenido.
 */
export function Guirnalda({ hidden }: { hidden: boolean }) {
  if (!useSeason()) return null;
  return <GuirnaldaArt className={styles.guirnalda} off={hidden} alternate={styles.titila} />;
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
