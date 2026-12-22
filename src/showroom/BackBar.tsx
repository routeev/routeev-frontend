import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconSearch } from "../map/panelIcons";
import { SearchField } from "./SearchField";
import { IconChevronLeft } from "./showroomIcons";
import styles from "./BackBar.module.css";

interface BackBarProps {
  /** La página de arriba: la marca desde la ficha, todas las marcas desde una marca. */
  to: string;
  label: string;
  query: string;
  onQueryChange: (q: string) => void;
}

/**
 * Arriba de la página de una marca y de la ficha: cómo volver y el buscador.
 * En el celular el buscador es una lupa que lleva al del índice.
 */
export function BackBar({ to, label, query, onQueryChange }: BackBarProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    /* Con texto en el buscador (escrito en escritorio, o un ?q= en la URL) el
       celular también lo muestra: si no, no habría cómo borrarlo. */
    <div className={styles.bar} data-searching={query ? "" : undefined}>
      <Link to={to} className={styles.back}>
        <IconChevronLeft size={18} />
        <span>{label}</span>
      </Link>
      <div className={styles.search}>
        <SearchField id="q-bar" size="bar" value={query} onChange={onQueryChange} />
      </div>
      <button
        type="button"
        className={styles.searchButton}
        aria-label={t.showroom.index.searchLabel}
        onClick={() => navigate("/showroom", { state: { focusSearch: true } })}
      >
        <IconSearch size={22} />
      </button>
    </div>
  );
}
