import type { Ref } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "../i18n/LanguageProvider";
import { normalizeForSearch } from "../shared/geo";
import { brandHref, linePath, searchCatalog, type Catalog, type CatalogBrand } from "./catalog";
import { useFormat } from "./format";
import { SearchField } from "./SearchField";
import styles from "./BrandIndex.module.css";

interface IndexHeroProps {
  catalog: Catalog;
  query: string;
  onQueryChange: (q: string) => void;
  inputRef: Ref<HTMLInputElement>;
}

/** Tres modelos y una marca que la gente busca. Si alguno sale del catálogo, no se muestra. */
const EXAMPLES = ["Dolphin", "Kwid", "Yuan Plus", "Audi"];

function exampleHref(catalog: Catalog, name: string): string | undefined {
  const { brands, lines } = searchCatalog(catalog, name);
  const brand = brands.find((b) => normalizeForSearch(b.name) === normalizeForSearch(name));
  if (brand) return brandHref(brand);
  return lines[0] && linePath(lines[0]);
}

/** La cabecera de /showroom: título, cuánto hay en el catálogo y el buscador grande. */
export function IndexHero({ catalog, query, onQueryChange, inputRef }: IndexHeroProps) {
  const { t } = useTranslation();
  const ti = t.showroom.index;
  const f = useFormat();
  const examples = query.trim()
    ? []
    : EXAMPLES.flatMap((name) => {
        const to = exampleHref(catalog, name);
        return to ? [{ name, to }] : [];
      });

  return (
    <section aria-labelledby="h-index" className={styles.hero}>
      <div className={styles.heading}>
        <h1 id="h-index">{ti.title}</h1>
        <p>{ti.intro(f.n(catalog.lineCount), catalog.brands.length)}</p>
      </div>
      <SearchField
        id="q-hero"
        size="hero"
        value={query}
        onChange={onQueryChange}
        inputRef={inputRef}
      />
      {examples.length > 0 && (
        <p className={styles.examples}>
          {ti.examples}{" "}
          {examples.map(({ name, to }) => (
            <Link key={name} to={to}>
              {name}
            </Link>
          ))}
        </p>
      )}
    </section>
  );
}

/**
 * Todas las marcas de la A a la Z. Las que tienen un solo modelo van directo a
 * su ficha y lo anuncian con el nombre del modelo.
 */
export function IndexBody({ catalog }: { catalog: Catalog }) {
  const { t } = useTranslation();
  const ti = t.showroom.index;

  const groups = new Map<string, CatalogBrand[]>();
  for (const brand of catalog.brands) {
    const list = groups.get(brand.letter) ?? [];
    list.push(brand);
    groups.set(brand.letter, list);
  }
  const letters = [...groups.keys()].sort((a, b) =>
    a === "#" ? 1 : b === "#" ? -1 : a.localeCompare(b)
  );

  return (
    <section aria-labelledby="h-az" className={styles.all}>
      <h2 id="h-az">{ti.allTitle(catalog.brands.length)}</h2>
      <div className={styles.directory}>
        {letters.map((letter) => (
          <div key={letter} className={styles.group}>
            <h3>{letter}</h3>
            <ul>
              {groups.get(letter)!.map((brand) => (
                <li key={brand.slug}>
                  <Link to={brandHref(brand)}>
                    <b>{brand.name}</b>{" "}
                    <span>
                      {brand.lines.length === 1
                        ? brand.lines[0]!.name
                        : ti.models(brand.lines.length)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
