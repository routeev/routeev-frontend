// Los dibujos de la edición Navidad, sin lógica. Quien los monta decide si hay
// temporada; ver NavidadDecor.tsx. Todos aria-hidden: son adorno, no contenido.
//
// Se pintan con tokens que existen en claro y en oscuro (--brand,
// --point-dest, --border-strong, --bg-panel...), así que funcionan en los dos
// temas sin un CSS de temporada. El único color propio es la luz cálida de
// la estrella (LUZ), el mismo amarillo de la vela de Halloween.
//
// Es verano en Uruguay: nada de nieve. La idea es la de la app -- una ruta con
// paradas de carga -- vestida de fiesta.

import { useId } from "react";

const LUZ = "#ffd27a";
const VERDE = "var(--brand)";
const VIOLETA = "var(--point-dest)";

/** Rayo chico centrado en (x, y), del tamaño `s` (1 = unos 10px de alto). */
function rayo(x: number, y: number, s: number): string {
  return `M${x + s} ${y - 5 * s}L${x - 3 * s} ${y + s}h${2.6 * s}l${-s} ${4 * s}l${4 * s} ${-6 * s}h${-2.6 * s}z`;
}

// Paradas del pino: el zigzag de la ruta baja de la estrella al tronco y cada
// vértice es un cargador. El % es lo que se carga en esa parada: el pino
// cuenta, en chiquito, lo que hace la app (cargar lo justo en cada parada).
const PARADAS = [
  { x: 58, y: 62, color: VIOLETA, pct: "80%" },
  { x: 104, y: 62, color: VERDE },
  { x: 44, y: 104, color: LUZ, pct: "60%" },
  { x: 118, y: 104, color: VIOLETA },
  { x: 32, y: 146, color: VERDE, pct: "90%" },
  { x: 130, y: 146, color: VIOLETA },
];
const ZIGZAG = "M81 30 L58 62 L104 62 L44 104 L118 104 L32 146 L130 146";

/**
 * El pino de paradas, para los estados vacíos (sin autos, sin viajes, sin
 * resultados). Reemplaza al ícono neutro: apilar dos ilustraciones es ruido.
 */
export function PinoArt({ className, size }: { className?: string; size: number }) {
  return (
    <svg
      className={className}
      viewBox="-30 0 200 190"
      width={size}
      height={(size * 190) / 200}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={ZIGZAG}
        fill="none"
        stroke="var(--brand-soft)"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={ZIGZAG}
        fill="none"
        stroke={VERDE}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {PARADAS.map(({ x, y, color, pct }) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="9" fill="var(--bg-panel)" stroke={color} strokeWidth="3" />
          <path d={rayo(x + 0.5, y + 0.5, 1)} fill={color} />
          {pct && (
            <text
              x={x - 16}
              y={y + 4}
              textAnchor="end"
              fontFamily="var(--font-display, 'Space Grotesk', sans-serif)"
              fontWeight="600"
              fontSize="11"
              fill="var(--text-muted)"
            >
              {pct}
            </text>
          )}
        </g>
      ))}
      <rect x="76" y="150" width="10" height="16" rx="2" fill="var(--border-strong)" />
      <rect x="44" y="160" width="26" height="22" rx="4" fill={VIOLETA} />
      <path d="M57 160v22M44 170h26" stroke="var(--bg-panel)" strokeWidth="3" />
      <rect x="92" y="164" width="22" height="18" rx="4" fill={VERDE} />
      <path d="M103 164v18" stroke="var(--bg-panel)" strokeWidth="3" />
      <rect x="118" y="170" width="16" height="12" rx="3" fill={LUZ} />
      <circle cx="81" cy="22" r="20" fill={LUZ} opacity="0.14" />
      <path
        d="M81 6l5.2 10.6 11.6 1.7-8.4 8.2 2 11.6L81 32.6 70.6 38.1l2-11.6-8.4-8.2 11.6-1.7z"
        fill={LUZ}
      />
      <path d={rayo(81.5, 22.5, 1.3)} fill="#3a2a10" />
    </svg>
  );
}

/** Pino chiquito para el interruptor: solo la silueta y la estrella, se lee a 20px. */
export function PinoIconArt({ className, size }: { className?: string; size: number }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 5 7 11h3l-4.5 6h13L14 11h3z" fill={VERDE} />
      <rect x="10.8" y="17" width="2.4" height="4" rx="0.6" fill="var(--border-strong)" />
      <path d="M12 1.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z" fill={LUZ} />
      <circle cx="10" cy="10.5" r="1.1" fill={VIOLETA} />
      <circle cx="14" cy="14.5" r="1.1" fill={LUZ} />
    </svg>
  );
}

/** Regalo con moño violeta y un rayo: el vacío de una BÚSQUEDA (estaciones filtradas). */
export function RegaloArt({ className, width }: { className?: string; width: number }) {
  return (
    <svg
      className={className}
      viewBox="40 22 120 100"
      width={width}
      height={(width * 100) / 120}
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="62"
        y="56"
        width="76"
        height="62"
        rx="8"
        fill="var(--bg-panel-raised)"
        stroke={VERDE}
        strokeWidth="2.5"
      />
      <rect
        x="56"
        y="42"
        width="88"
        height="18"
        rx="5"
        fill="var(--bg-panel-raised)"
        stroke={VERDE}
        strokeWidth="2.5"
      />
      <rect x="94" y="42" width="12" height="76" fill={VIOLETA} />
      <path
        d="M100 42c-8-18-30-20-28-6s28 6 28 6c8-18 30-20 28-6s-28 6-28 6"
        fill="none"
        stroke={VIOLETA}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="41" r="5" fill={VIOLETA} />
      <path d={rayo(100.5, 88, 2)} fill={LUZ} />
    </svg>
  );
}

/**
 * Gorrito de fiesta para la esquina del logo. Violeta con el pompón blanco y
 * no rojo: en la app el rojo es "fuera de servicio" y "batería baja".
 */
export function GorroArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 22" aria-hidden="true" focusable="false">
      <path d="M4 17C6 7 13 2 21 4c2 .5 3 3 2.5 6L22 17z" fill={VIOLETA} />
      <rect x="2" y="15" width="22" height="5" rx="2.5" fill="#f3f0fa" />
      <circle cx="24" cy="10.5" r="3" fill="#f3f0fa" />
    </svg>
  );
}

// Foquitos de la guirnalda en un tramo de 288px: dos ondas de cable de 144.
// `y` es la altura del cable en ese punto (una parábola de 12px de caída).
const FOCOS = [
  { x: 24, y: 6.7, color: VERDE },
  { x: 72, y: 12, color: LUZ },
  { x: 120, y: 6.7, color: VIOLETA },
  { x: 168, y: 6.7, color: LUZ },
  { x: 216, y: 12, color: VERDE },
  { x: 264, y: 6.7, color: VIOLETA },
];

/** Luces de patio en verano. El dibujo se repite a lo ancho; uno de cada dos focos titila. */
export function GuirnaldaArt({
  className,
  alternate,
  off,
}: {
  className?: string;
  alternate?: string;
  off: boolean;
}) {
  const id = useId();
  const tramo = { width: 288, height: 34, patternUnits: "userSpaceOnUse" as const };
  const focos = (resto: number) =>
    FOCOS.filter((_, i) => i % 2 === resto).map(({ x, y, color }) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        <circle cy="9" r="9" fill={color} opacity="0.16" />
        <path d="M0 4C3 4 4 7 4 9.5a4 4 0 0 1-8 0C-4 7-3 4 0 4z" fill={color} stroke="var(--bg)" />
        <rect x="-2" y="-0.5" width="4" height="5" rx="1" fill="var(--border-strong)" />
      </g>
    ));
  return (
    <svg
      className={className}
      data-off={off || undefined}
      data-adorno="guirnalda"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id={`${id}a`} {...tramo}>
          <path
            d="M0 0Q72 24 144 0Q216 24 288 0"
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="1.5"
          />
          {focos(0)}
        </pattern>
        <pattern id={`${id}b`} {...tramo}>
          {focos(1)}
        </pattern>
      </defs>
      <rect width="100%" height="34" fill={`url(#${id}a)`} />
      <rect width="100%" height="34" fill={`url(#${id}b)`} className={alternate} />
    </svg>
  );
}
