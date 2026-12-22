import { useEffect, useRef, useState } from "react";
import { DestinationPin } from "../landing/AppPreview";
import { ROUTE } from "../landing/tripRoute";
import styles from "./RouteStroke.module.css";

// El último punto entra a la ciudad de costado: así de cerca parecería un gancho.
const [END_X, END_Y] = [550, 94];
const ROAD = ROUTE.slice(0, -1);
// Menos puntos: con un trazo tan grueso, el detalle del mapa se ve serruchado.
const BOLD = ROAD.filter((_, i) => i % 5 === 0 || i === ROAD.length - 1);

export interface StrokeLayout {
  /** Dónde cae la punta del pin, en px de la caja. */
  x: number;
  y: number;
  /** Escala de la ruta y del pin. */
  scale: number;
  pin: number;
  width: number;
  /** La ruta se corta a esta altura; de ahí al pin sigue punteada. */
  cutAt?: number;
}

interface RouteStrokeProps {
  layout: (width: number, height: number) => StrokeLayout;
  className?: string;
}

/**
 * La ruta de la home, de trazo grueso y llegando a su destino, para ilustrar
 * otras páginas públicas. Ocupa la caja que la contiene (position: relative).
 */
export function RouteStroke({ layout, className }: RouteStrokeProps) {
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (!ref.current || !("ResizeObserver" in window)) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSize([entry.contentRect.width, entry.contentRect.height]);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const l = size && layout(...size);
  const points = l
    ? BOLD.map(([x, y]) => [(x - END_X) * l.scale + l.x, (y - END_Y) * l.scale + l.y] as const)
    : [];
  const line = (from: number, to: number) => {
    const part = points.filter(([, y]) => y > from && y <= to);
    return part.length ? `M${part.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}` : "";
  };

  return (
    <svg
      ref={ref}
      className={[styles.stroke, className].filter(Boolean).join(" ")}
      aria-hidden="true"
    >
      {l && (
        <>
          <path
            className={styles.road}
            pathLength="1"
            strokeWidth={l.width}
            d={line(l.cutAt ?? -Infinity, Infinity)}
          />
          {l.cutAt !== undefined && (
            <path
              className={styles.missing}
              strokeWidth={l.width * 0.16}
              strokeDasharray={`1 ${l.width * 0.5}`}
              d={line(-Infinity, l.cutAt - l.width * 0.6)}
            />
          )}
          <g transform={`translate(${l.x} ${l.y + 4}) scale(${l.pin})`}>
            <DestinationPin flag />
          </g>
        </>
      )}
    </svg>
  );
}
