import { Link } from "react-router-dom";
import { useTranslation } from "../i18n/LanguageProvider";
import { CONTACT_EMAIL } from "../landing/LandingFooter";
import { LegalLayout } from "./LegalLayout";
import styles from "./LegalLayout.module.css";

export function TermsPage() {
  const { t } = useTranslation();
  const s = t.legal.terms;
  const email = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

  return (
    <LegalLayout title={s.pageTitle} description={s.metaDescription} path="/terminos">
      <h1>{s.pageTitle}</h1>
      <p className={styles.fecha}>{s.lastUpdated}</p>

      <p className={styles.resumen}>
        {s.summaryBefore} <strong>{s.summaryBold}</strong> {s.summaryAfter}
      </p>

      <h2>{s.whatIs.heading}</h2>
      <p>{s.whatIs.body}</p>
      <p>
        {s.whatIs.contactBefore} {email}
        {s.whatIs.contactAfter}
      </p>

      <h2>{s.usage.heading}</h2>
      <ul>
        <li>{s.usage.items.free}</li>
        <li>{s.usage.items.account}</li>
        <li>{s.usage.items.minors}</li>
        <li>{s.usage.items.noAbuse}</li>
        <li>{s.usage.items.suspend}</li>
      </ul>

      <h2>{s.accuracy.heading}</h2>
      <p>{s.accuracy.intro}</p>
      <ul>
        <li>
          <strong>{s.accuracy.rangeBold}</strong> {s.accuracy.rangeRest}
        </li>
        <li>
          <strong>{s.accuracy.aiBold}</strong> {s.accuracy.aiRest}
        </li>
        <li>
          <strong>{s.accuracy.statusBold}</strong> {s.accuracy.statusRest}
        </li>
        <li>
          <strong>{s.accuracy.costBold}</strong> {s.accuracy.costRest}
        </li>
        <li>
          <strong>{s.accuracy.radarBold}</strong> {s.accuracy.radarRest}
        </li>
        <li>{s.accuracy.roads}</li>
      </ul>

      <h2>{s.driving.heading}</h2>
      <p>
        <strong>{s.driving.responsibleBold}</strong> {s.driving.responsibleRest}
      </p>
      <p>{s.driving.thirdParty}</p>

      <h2>{s.content.heading}</h2>
      <p>{s.content.intro}</p>
      <ul>
        <li>{s.content.items.rules}</li>
        <li>{s.content.items.license}</li>
        <li>{s.content.items.moderation}</li>
        <li>{s.content.items.removal}</li>
        <li>{s.content.items.responsibility}</li>
      </ul>

      <h2>{s.liability.heading}</h2>
      <p>{s.liability.body}</p>

      <h2>{s.ip.heading}</h2>
      <p>
        {s.ip.part1}{" "}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
          {s.ip.osmLabel}
        </a>
        {s.ip.part2}{" "}
        <a href="https://openfreemap.org" target="_blank" rel="noopener">
          {s.ip.basemapLabel}
        </a>
        {s.ip.part3}
      </p>
      <p>{s.ip.sources}</p>
      <p>
        {s.ip.weatherBefore}{" "}
        <a href="https://open-meteo.com" target="_blank" rel="noopener">
          {s.ip.weatherLabel}
        </a>
        {s.ip.weatherAfter}
      </p>

      <h2>{s.accounts.heading}</h2>
      <p>
        {s.accounts.before} {email}
        {s.accounts.afterEmailBeforeLink}{" "}
        <Link to="/privacidad">{s.accounts.privacyLinkLabel}</Link>
        {s.accounts.after}
      </p>

      <h2>{s.changes.heading}</h2>
      <p>{s.changes.body}</p>

      <h2>{s.law.heading}</h2>
      <p>{s.law.body}</p>

      <p className={styles.nota}>{s.note}</p>
    </LegalLayout>
  );
}
