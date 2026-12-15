// Los dibujos de la edición Navidad, sin lógica. Quien los monta decide si hay
// temporada; ver NavidadDecor.tsx. Todos aria-hidden: son adorno, no contenido.
//
// Se pintan con tokens que existen en claro y en oscuro (--brand,
// --point-dest, --border-strong, --bg-panel...), así que funcionan en los dos
// temas sin un CSS de temporada. El único color propio es la luz cálida de
// las bombitas y la estrella (LUZ), el mismo amarillo de la vela de Halloween.
//
// Es verano en Uruguay: nada de nieve. La idea es la de la app -- una ruta con
// paradas de carga -- vestida de fiesta.

const LUZ = "#ffd27a";
const VERDE = "var(--brand)";
const VIOLETA = "var(--point-dest)";
const COLORES = [VERDE, VIOLETA, LUZ] as const;

/** Rayo chico centrado en (x, y), del tamaño `s` (1 = unos 10px de alto). */
function rayo(x: number, y: number, s: number): string {
  return `M${x + s} ${y - 5 * s}L${x - 3 * s} ${y + s}h${2.6 * s}l${-s} ${4 * s}l${4 * s} ${-6 * s}h${-2.6 * s}z`;
}

// La guirnalda cuelga en una curva (Bézier) a lo ancho del dibujo y termina
// enchufada a un cargador a la derecha. Las bombitas se reparten sobre la
// curva: se calculan una vez, no en cada render.
const W = 1200;
const P0 = [8, 6] as const;
const P1 = [320, 44] as const;
const P2 = [800, 44] as const;
const P3 = [1140, 12] as const;
const CURVA = `M${P0[0]} ${P0[1]} C ${P1[0]} ${P1[1]}, ${P2[0]} ${P2[1]}, ${P3[0]} ${P3[1]}`;

function puntoEn(t: number): [number, number] {
  const u = 1 - t;
  const c = (i: 0 | 1) =>
    u ** 3 * P0[i] + 3 * u * u * t * P1[i] + 3 * u * t * t * P2[i] + t ** 3 * P3[i];
  return [c(0), c(1)];
}

const BOMBITAS = Array.from({ length: 17 }, (_, i) => {
  const [x, y] = puntoEn((i + 0.6) / 17.6);
  return { x, y, color: COLORES[i % 3]!, giro: ((i % 3) - 1) * 10, i };
});

/**
 * Guirnalda de bombitas enchufada a un cargador. Mide 1200 x 72, el ancho del
 * contenido: se dibuja entera y a escala 1 (meet), nunca recortada ni
 * estirada. Quien la monta le da ese ancho (ver NavidadDecor.module.css).
 */
export function GarlandArt({
  className,
  bulbClassName,
}: {
  className?: string;
  bulbClassName?: string;
}) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${W} 72`}
      preserveAspectRatio="xMidYMin meet"
      aria-hidden="true"
      focusable="false"
    >
      <path d={CURVA} fill="none" stroke="var(--border-strong)" strokeWidth="2.4" />
      {BOMBITAS.map(({ x, y, color, giro, i }) => (
        <g
          key={i}
          transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(0.74) rotate(${giro}) translate(${(-x).toFixed(1)} ${(-y).toFixed(1)})`}
        >
          <rect x={x - 4} y={y} width="8" height="7" rx="1.5" fill="var(--border-strong)" />
          <g className={bulbClassName} style={{ animationDelay: `${(i % 5) * 0.45}s` }}>
            <circle cx={x} cy={y + 17} r="15" fill={color} opacity="0.16" />
            <path
              d={`M${x} ${y + 6}c6 0 7 7 6.5 11c-.6 4-3.5 6.5-6.5 6.5s-5.9-2.5-6.5-6.5c-.5-4 .5-11 6.5-11z`}
              fill={color}
            />
          </g>
          <path
            d={`M${x - 3} ${y + 11}q0-2 2-3`}
            stroke="#fff"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
            opacity="0.6"
          />
        </g>
      ))}
      {/* El cable baja hasta el cargador: la guirnalda "carga" como un auto. */}
      <path
        d="M1140 12 C 1156 8 1160 18 1166 24"
        fill="none"
        stroke="var(--border-strong)"
        strokeWidth="2.4"
      />
      <rect
        x="1156"
        y="24"
        width="34"
        height="44"
        rx="8"
        fill="var(--bg-panel-raised)"
        stroke="var(--border-strong)"
        strokeWidth="1.5"
      />
      <rect x="1163" y="33" width="20" height="13" rx="3" fill={VERDE} />
      <path d={rayo(1173.5, 39.5, 0.9)} fill="var(--bg)" />
      <circle cx="1173" cy="56" r="5.5" fill="none" stroke={VERDE} strokeWidth="2" />
      <rect x="1159" y="20" width="10" height="8" rx="2" fill={VERDE} />
    </svg>
  );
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
