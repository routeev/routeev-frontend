import type { ReactNode } from "react";
import styles from "./Switch.module.css";

/**
 * Interruptor del sistema (Figma: «Switch»). Para una preferencia que se
 * prende o se apaga y tiene efecto en el momento, como «Vibrar al
 * acercarme a un radar». Para elegir entre opciones que se confirman después,
 * un checkbox o un segmentado.
 *
 * Es un <button role="switch">: el lector de pantalla dice «interruptor,
 * activado/desactivado», y el texto va adentro, así que tocar la fila entera
 * cambia el valor. Mismo patrón que el «Ida y vuelta» del simulador.
 */
export function Switch({
  checked,
  onChange,
  label,
  help,
  disabled,
  className,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  /** Una línea debajo del título, opcional. */
  help?: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      className={[styles.row, className].filter(Boolean).join(" ")}
      onClick={() => onChange(!checked)}
    >
      <span className={styles.text}>
        <span className={styles.title}>{label}</span>
        {help && <span className={styles.help}>{help}</span>}
      </span>
      <span className={styles.track} aria-hidden="true">
        <span className={styles.knob} />
      </span>
    </button>
  );
}
