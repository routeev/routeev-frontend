import { DestinationPin } from "../landing/AppPreview";
import uruguayMap from "../landing/img/uruguay.webp";
import { DESTINATION, MAP_HEIGHT, MAP_WIDTH, ORIGIN, ROUTE } from "../landing/tripRoute";
import styles from "./LoginPage.module.css";

const PATH = `M${ROUTE.map((p) => p.join(" ")).join("L")}`;

/** El viaje de la home sobre el mapa del país. Decorativo. */
export function LoginMap() {
  return (
    <svg className={styles.map} viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}>
      <image href={uruguayMap} width={MAP_WIDTH} height={MAP_HEIGHT} />
      <path className={styles.routeEdge} d={PATH} />
      <path className={styles.route} pathLength="1" d={PATH} />
      <circle className={styles.origin} cx={ORIGIN[0]} cy={ORIGIN[1]} r="10" />
      <g transform={`translate(${DESTINATION.join(" ")}) scale(1.5)`}>
        <DestinationPin flag />
      </g>
      <text x={ORIGIN[0] + 19} y={ORIGIN[1] + 8}>
        Montevideo
      </text>
      <text x={DESTINATION[0] + 34} y={DESTINATION[1] - 18}>
        Rivera
      </text>
    </svg>
  );
}
