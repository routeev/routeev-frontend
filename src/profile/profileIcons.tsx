/**
 * Íconos del perfil que no tienen el panel de /app ni la landing (los demás
 * se importan de map/panelIcons). Mismo trazo: 1.6, extremos redondeados.
 */

interface IconProps {
  size?: number;
}

function svgProps(size: number, strokeWidth = 1.6) {
  return {
    viewBox: "0 0 24 24",
    width: size,
    height: size,
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: false,
  };
}

/** "⋯" de la tarjeta de un auto (escritorio). */
export function IconDots({ size = 20 }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="5.5" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="18.5" cy="12" r="1.6" />
    </svg>
  );
}

export function IconImageOff({ size = 18 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <path d="M4 5l16 14" />
    </svg>
  );
}

export function IconTrash({ size = 18 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="M4.5 7h15M10 7V4.5h4V7M6.5 7l1 12.5h9l1-12.5" />
    </svg>
  );
}

export function IconPencil({ size = 22 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="M4 20h4L19 9l-4-4L4 16z" />
      <path d="M13.5 6.5l4 4" />
    </svg>
  );
}

export function IconMail({ size = 18 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="M4 7l8 6 8-6" />
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
    </svg>
  );
}

/** "Ver en el mapa": un mapa plegado. */
export function IconMap({ size = 16 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="M9 4.5L3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5z" />
      <path d="M9 4.5v13M15 6.5v13" />
    </svg>
  );
}
