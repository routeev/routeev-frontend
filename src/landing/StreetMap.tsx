import montevideoStreets from "./img/montevideo.webp";
import { BOLT_PATH } from "./homeIcons";

const WIDTH = 852;
const HEIGHT = 357;

function ChargerMarker({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect
        x="-17"
        y="-17"
        width="34"
        height="34"
        rx="8"
        fill="#e9eef3"
        stroke="#131c28"
        strokeWidth="2"
      />
      <path transform="translate(-16.8 -16.8) scale(1.2)" fill="#131c28" d={BOLT_PATH} />
    </g>
  );
}

/** Calles del centro de Montevideo (OpenStreetMap), recortadas con `viewBox`. */
export function StreetMap({
  viewBox = `0 0 ${WIDTH} ${HEIGHT}`,
  sample = false,
}: {
  viewBox?: string;
  /** Solo el marcador de la estación de ejemplo, sin los cargadores reales ni el auto. */
  sample?: boolean;
}) {
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMid slice">
      <image href={montevideoStreets} width={WIDTH} height={HEIGHT} />
      {sample ? (
        <ChargerMarker x={695} y={82} scale={0.6} />
      ) : (
        <>
          <circle cx="460" cy="258.4" r="20" fill="#3aa0ff" fillOpacity=".25" />
          <circle cx="460" cy="258.4" r="9" fill="#3aa0ff" stroke="#fff" strokeWidth="3" />
          <ChargerMarker x={562.4} y={98.6} />
          <ChargerMarker x={772} y={248.6} />
        </>
      )}
    </svg>
  );
}
