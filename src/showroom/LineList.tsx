import { memo, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconCar } from "../map/panelIcons";
import { cloudinaryResize } from "../shared/cloudinaryResize";
import { linePath, metricOf, metricScale, type CatalogLine, type SortKey } from "./catalog";
import { useFormat, type Format } from "./format";
import { useModelPhoto } from "./useModelPhoto";
import styles from "./LineList.module.css";
import ui from "./ui.module.css";

/** Las de la primera pantalla piden su foto ya; el resto, al acercarse. */
const EAGER_PHOTOS = 6;

const DECIMALS: Record<SortKey, number> = { range: 0, battery: 1, charging: 0, consumption: 1 };

interface LineListProps {
  lines: CatalogLine[];
  /** El dato que dibuja la línea de cada auto. */
  metric?: SortKey;
  /** Los autos que fijan la escala: todos los de la marca, aunque haya un filtro puesto. */
  scaleOf?: CatalogLine[];
  /** En los resultados de búsqueda va la marca adelante del nombre. */
  showBrand?: boolean;
}

/**
 * Los modelos de una marca (o de una búsqueda) sobre una misma escala: la
 * línea llega hasta la versión que menos da y sigue, más clara, hasta la que
 * más. En el celular la escala no entra y quedan la línea y el número.
 */
export function LineList({
  lines,
  metric = "range",
  scaleOf = lines,
  showBrand = false,
}: LineListProps) {
  const { t } = useTranslation();
  const f = useFormat();
  const { max, step } = metricScale(scaleOf, metric);
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);

  return (
    <div className={styles.chart} style={{ "--step": `${(step / max) * 100}%` } as CSSProperties}>
      <div className={styles.axis} aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick} style={{ left: `${(tick / max) * 100}%` }}>
            {f.n(tick)}
            {tick === max && ` ${t.showroom.card.units[metric]}`}
          </span>
        ))}
      </div>
      <ol className={styles.rows}>
        {lines.map((line, i) => (
          <li key={`${line.brandSlug}/${line.slug}`}>
            <Row
              line={line}
              metric={metric}
              max={max}
              showBrand={showBrand}
              eager={i < EAGER_PHOTOS}
              f={f}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}

interface RowProps {
  line: CatalogLine;
  metric: SortKey;
  max: number;
  showBrand: boolean;
  eager: boolean;
  f: Format;
}

// memo: una búsqueda amplia monta decenas de estas, y sin esto se
// reconciliaban todas en cada tecla del buscador.
const Row = memo(function Row({ line, metric, max, showBrand, eager, f }: RowProps) {
  const { t } = useTranslation();
  const tc = t.showroom.card;
  const fullName = `${line.brand} ${line.name}`;
  const { ref, photo, onPhotoError } = useModelPhoto(fullName, eager, line.photo);
  const found = photo?.encontrada && photo.url;
  const [low, high] = metricOf(line, metric);
  const value = f.range(low, high, DECIMALS[metric]);
  const detail = [
    line.aliases[0] && tc.local(line.aliases[0]),
    line.versions.length > 1 && t.showroom.index.versions(line.versions.length),
  ].filter(Boolean);

  return (
    <Link to={linePath(line)} className={styles.row} aria-label={tc.aria[metric](fullName, value)}>
      <div className={styles.photo} ref={ref}>
        {found ? (
          <img
            src={cloudinaryResize(photo.url, 300)}
            alt=""
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            onError={onPhotoError}
          />
        ) : (
          <IconCar size={30} />
        )}
      </div>
      <span className={styles.name}>
        <b>
          {showBrand ? fullName : line.name}
          {line.ai && <span className={ui.pill}>{tc.ai}</span>}
        </b>
        {detail.length > 0 && <small>{detail.join(", ")}</small>}
      </span>
      <span className={styles.bar}>
        <i
          style={
            {
              "--low": low / Math.max(high, 1e-6),
              width: `${(high / max) * 100}%`,
            } as CSSProperties
          }
        />
      </span>
      <span className={styles.value}>
        <b>{value}</b> {tc.units[metric]}
      </span>
    </Link>
  );
});
