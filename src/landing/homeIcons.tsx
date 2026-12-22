/**
 * Íconos que solo usa la home; los que ya existían salen de landingIcons,
 * map/panelIcons y map/connectorIcons. Mismo trazo: 1.6, extremos redondeados.
 */

interface IconProps {
  size?: number;
}

const stroked = (size: number, strokeWidth = 1.6) => ({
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
});

const filled = (width: number, height: number, viewBox = `0 0 ${width} ${height}`) => ({
  viewBox,
  width,
  height,
  fill: "currentColor",
  "aria-hidden": true,
  focusable: false,
});

function Outline({ size, d }: { size: number; d: string }) {
  return (
    <svg {...stroked(size)}>
      <path d={d} />
    </svg>
  );
}

export function IconMenuTwo({ size = 24 }: IconProps) {
  return <Outline size={size} d="M4 8h16M4 16h16" />;
}

export function IconSteps({ size = 22 }: IconProps) {
  return <Outline size={size} d="M10 6h10M10 12h10M10 18h10M4 6h1.5M4 12h1.5M4 18h1.5" />;
}

export function IconCarScreen({ size = 22 }: IconProps) {
  return (
    <Outline
      size={size}
      d="M5 5h14a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 19 17H5a2.5 2.5 0 0 1-2.5-2.5v-7A2.5 2.5 0 0 1 5 5zM9 20.5h6M12 17v3.5M6.5 13.5l3-4 3 2.5 5-4"
    />
  );
}

export function IconHelp({ size = 22 }: IconProps) {
  return (
    <Outline
      size={size}
      d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM9.4 9.5a2.7 2.7 0 1 1 3.9 2.4c-.9.5-1.3 1-1.3 2M12 16.9v.1"
    />
  );
}

export function IconShield({ size = 22 }: IconProps) {
  return (
    <Outline size={size} d="M12 3l7.5 2.8v5.4c0 4.6-3 8.1-7.5 9.8-4.5-1.7-7.5-5.2-7.5-9.8V5.8z" />
  );
}

export function IconDocument({ size = 22 }: IconProps) {
  return (
    <Outline
      size={size}
      d="M6.5 3H14l4.5 4.5V20a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM9 12.5h6M9 16.5h6"
    />
  );
}

export function IconStar({ size = 22 }: IconProps) {
  return (
    <Outline
      size={size}
      d="M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8-4.2-4.1 5.9-.9z"
    />
  );
}

export function IconShop({ size = 22 }: IconProps) {
  return (
    <Outline
      size={size}
      d="M4 10v9.5h16V10M3 9l1.8-4.5h14.4L21 9c0 1.5-1.3 2.5-3 2.5S15 10.5 15 9c0 1.5-1.3 2.5-3 2.5S9 10.5 9 9c0 1.5-1.3 2.5-3 2.5S3 10.5 3 9zM10 19.5v-4.5h4v4.5"
    />
  );
}

export function IconCall({ size = 20 }: IconProps) {
  return (
    <Outline
      size={size}
      d="M6 3.5h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.7 2 2 0 0 1 6 3.5z"
    />
  );
}

export function IconMusic({ size = 20 }: IconProps) {
  return (
    <Outline
      size={size}
      d="M9 18V5.5l10-2V16M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z"
    />
  );
}

export function IconGrid({ size = 20 }: IconProps) {
  return (
    <Outline size={size} d="M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z" />
  );
}

/** El de map/panelIcons, con el trazo más grueso que pide un botón lleno. */
export function IconTrip({ size = 22 }: IconProps) {
  return (
    <svg {...stroked(size, 2)}>
      <circle cx="6" cy="18" r="2.2" />
      <path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7M16 3.5l3 2.5-3 2.5" />
    </svg>
  );
}

export function IconPause({ size = 18 }: IconProps) {
  return (
    <svg {...filled(size, size, "0 0 24 24")}>
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

export function IconPlay({ size = 18 }: IconProps) {
  return (
    <svg {...filled(size, size, "0 0 24 24")}>
      <path d="M8 5l11 7-11 7z" />
    </svg>
  );
}

export const BOLT_PATH = "M15.5 5 8 15.5h5.5L12.5 23 20 12.5h-5.5Z";

export function IconCharger({ size = 28 }: IconProps) {
  return (
    <svg {...filled(size, size, "0 0 28 28")}>
      <path d={BOLT_PATH} />
    </svg>
  );
}

// La barra de estado de los teléfonos y de las pantallas de auto.

export function IconSignal() {
  return (
    <svg {...filled(18, 12)}>
      <rect y="8" width="3" height="4" rx="1" />
      <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
      <rect x="10" y="3" width="3" height="9" rx="1" />
      <rect x="15" width="3" height="12" rx="1" />
    </svg>
  );
}

export function IconWifi() {
  return (
    <svg {...stroked(17, 1.8)} viewBox="0 0 17 12" height={12}>
      <path d="M1.2 4.2a10.5 10.5 0 0 1 14.6 0M4 7.2a6.5 6.5 0 0 1 9 0" />
      <circle cx="8.5" cy="10.3" r=".8" fill="currentColor" />
    </svg>
  );
}

export function IconBattery() {
  return (
    <svg {...filled(27, 13)}>
      <rect
        x=".5"
        y=".5"
        width="22"
        height="12"
        rx="3.5"
        fill="none"
        stroke="currentColor"
        opacity=".5"
      />
      <rect x="2" y="2" width="19" height="9" rx="2" />
      <path d="M24.5 4.5v4c1-.3 1.5-1 1.5-2s-.5-1.7-1.5-2z" opacity=".5" />
    </svg>
  );
}

/* Los dos sistemas del auto, dibujados en un solo color: no son los archivos
 * oficiales de Google ni de Apple. */

export function IconAndroidAuto() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="24" fill="var(--elevado)" />
      <path
        d="M24 11.5 36 34.5 24 29.2 12 34.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
      <path d="M24 20.5 28.3 28.2 24 26.3 19.7 28.2Z" fill="currentColor" />
    </svg>
  );
}

export function IconCarPlay() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <rect width="48" height="48" rx="11" fill="var(--elevado)" />
      <path
        d="M33.2 14.8a13 13 0 1 0 0 18.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M21.5 18.6v10.8L36.5 24Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
