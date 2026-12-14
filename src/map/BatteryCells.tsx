import styles from "./BatteryCells.module.css";

/**
 * Medidor de batería de 10 celdas (diseño del sistema: «Medidor de batería»).
 * Cada celda vale 10 %; se redondea, pero con algo de batería se ve al menos
 * una celda (13 % no puede leerse como vacío).
 *
 * Es solo visual (aria-hidden): el valor y el nivel ya están escritos al lado
 * («100 %», «Alta», «Llegás con 13 %»), así que un lector de pantalla no
 * necesita leer las celdas una por una.
 */
export type BatteryTone = "positive" | "warning" | "danger";

const CELDAS = 10;

export function BatteryCells({
  pct,
  tone,
  className,
}: {
  pct: number;
  tone: BatteryTone;
  className?: string;
}) {
  const valor = Math.max(0, Math.min(100, pct));
  const llenas = valor > 0 ? Math.max(1, Math.round(valor / (100 / CELDAS))) : 0;
  return (
    <div
      className={[styles.cells, styles[tone], className].filter(Boolean).join(" ")}
      data-tone={tone}
      aria-hidden="true"
    >
      {Array.from({ length: CELDAS }, (_, i) => (
        <span key={i} className={i < llenas ? styles.on : styles.off} />
      ))}
    </div>
  );
}
