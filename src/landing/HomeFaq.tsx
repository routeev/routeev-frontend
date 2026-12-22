import { useTranslation } from "../i18n/LanguageProvider";
import { IconPlus } from "../map/panelIcons";
import styles from "./LandingPage.module.css";

/** Dudas. <details> con el mismo name: abrir una cierra la otra, sin JavaScript. */
export function HomeFaq() {
  const { t } = useTranslation();
  const { title, items } = t.landing.faq;
  return (
    <section
      id="dudas"
      aria-labelledby="dudas-titulo"
      className={[styles.dudas, styles.alterna].join(" ")}
    >
      <div className={styles.ancho}>
        <h2 id="dudas-titulo" className={styles.gran}>
          {title}
        </h2>
        {items.map(({ question, answer }) => (
          <details key={question} name="dudas">
            <summary>
              {question}
              <IconPlus size={28} />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
