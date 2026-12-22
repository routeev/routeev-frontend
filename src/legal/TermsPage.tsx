import { Link } from "react-router-dom";
import { useTranslation } from "../i18n/LanguageProvider";
import { CONTACT_EMAIL } from "../site/SiteFooter";
import { LegalLayout } from "./LegalLayout";

export function TermsPage() {
  const { t } = useTranslation();
  const s = t.legal.terms;
  const email = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

  return (
    <LegalLayout
      title={s.pageTitle}
      description={s.metaDescription}
      path="/terminos"
      lastUpdated={s.lastUpdated}
      summary={
        <>
          {s.summaryBefore} <strong>{s.summaryBold}</strong> {s.summaryAfter}
        </>
      }
      note={s.note}
      sections={[
        {
          id: "whatIs",
          heading: s.whatIs.heading,
          body: (
            <>
              <p>{s.whatIs.body}</p>
              <p>
                {s.whatIs.contactBefore} {email}
                {s.whatIs.contactAfter}
              </p>
            </>
          ),
        },
        {
          id: "usage",
          heading: s.usage.heading,
          body: (
            <>
              <ul>
                <li>{s.usage.items.free}</li>
                <li>{s.usage.items.account}</li>
                <li>{s.usage.items.minors}</li>
                <li>{s.usage.items.noAbuse}</li>
                <li>{s.usage.items.suspend}</li>
              </ul>
            </>
          ),
        },
        {
          id: "accuracy",
          heading: s.accuracy.heading,
          body: (
            <>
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
            </>
          ),
        },
        {
          id: "driving",
          heading: s.driving.heading,
          body: (
            <>
              <p>
                <strong>{s.driving.responsibleBold}</strong> {s.driving.responsibleRest}
              </p>
              <p>{s.driving.thirdParty}</p>
            </>
          ),
        },
        {
          id: "content",
          heading: s.content.heading,
          body: (
            <>
              <p>{s.content.intro}</p>
              <ul>
                <li>{s.content.items.rules}</li>
                <li>{s.content.items.license}</li>
                <li>{s.content.items.moderation}</li>
                <li>{s.content.items.removal}</li>
                <li>{s.content.items.responsibility}</li>
              </ul>
            </>
          ),
        },
        {
          id: "liability",
          heading: s.liability.heading,
          body: (
            <>
              <p>{s.liability.body}</p>
            </>
          ),
        },
        {
          id: "ip",
          heading: s.ip.heading,
          body: (
            <>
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
            </>
          ),
        },
        {
          id: "accounts",
          heading: s.accounts.heading,
          body: (
            <>
              <p>
                {s.accounts.before} {email}
                {s.accounts.afterEmailBeforeLink}{" "}
                <Link to="/privacidad">{s.accounts.privacyLinkLabel}</Link>
                {s.accounts.after}
              </p>
            </>
          ),
        },
        {
          id: "changes",
          heading: s.changes.heading,
          body: (
            <>
              <p>{s.changes.body}</p>
            </>
          ),
        },
        {
          id: "law",
          heading: s.law.heading,
          body: (
            <>
              <p>{s.law.body}</p>
            </>
          ),
        },
      ]}
    />
  );
}
