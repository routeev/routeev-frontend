import { useTranslation } from "../i18n/LanguageProvider";
import { CONTACT_EMAIL } from "../site/SiteFooter";
import { LegalLayout } from "./LegalLayout";

export function PrivacyPage() {
  const { t } = useTranslation();
  const p = t.legal.privacy;

  return (
    <LegalLayout
      title={p.pageTitle}
      description={p.metaDescription}
      path="/privacidad"
      lastUpdated={p.lastUpdated}
      summary={p.summary}
      note={p.note}
      sections={[
        {
          id: "responsible",
          heading: p.responsible.heading,
          body: (
            <>
              <p>
                {p.responsible.before} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                {p.responsible.after}
              </p>
            </>
          ),
        },
        {
          id: "dataCollected",
          heading: p.dataCollected.heading,
          body: (
            <>
              <p>{p.dataCollected.intro}</p>
              <h3>{p.noAccount.heading}</h3>
              <p>{p.noAccount.body}</p>
              <h3>{p.withAccount.heading}</h3>
              <ul>
                <li>
                  <strong>{p.withAccount.account.label}</strong> {p.withAccount.account.body}
                </li>
                <li>
                  <strong>{p.withAccount.profilePhoto.label}</strong>{" "}
                  {p.withAccount.profilePhoto.body}
                </li>
                <li>
                  <strong>{p.withAccount.vehicles.label}</strong> {p.withAccount.vehicles.body}
                </li>
                <li>
                  <strong>{p.withAccount.history.label}</strong> {p.withAccount.history.body}
                </li>
                <li>
                  <strong>{p.withAccount.contributions.label}</strong>{" "}
                  {p.withAccount.contributions.body}
                </li>
              </ul>
              <h3>{p.google.heading}</h3>
              <p>{p.google.body}</p>
              <h3>{p.mobileTracking.heading}</h3>
              <p>{p.mobileTracking.body}</p>
              <p>{p.mobileTracking.apps}</p>
              <p>{p.mobileTracking.carplay}</p>
            </>
          ),
        },
        {
          id: "usage",
          heading: p.usage.heading,
          body: (
            <>
              <ul>
                <li>{p.usage.items.login}</li>
                <li>{p.usage.items.routes}</li>
                <li>{p.usage.items.emails}</li>
                <li>{p.usage.items.stats}</li>
              </ul>
              <p>
                <strong>{p.usage.noSellBold}</strong>
                {p.usage.noSellRest}
              </p>
            </>
          ),
        },
        {
          id: "sharing",
          heading: p.sharing.heading,
          body: (
            <>
              <p>{p.sharing.intro}</p>
              <ul>
                <li>{p.sharing.items.hosting}</li>
                <li>{p.sharing.items.cloudinary}</li>
                <li>{p.sharing.items.resend}</li>
                <li>{p.sharing.items.posthog}</li>
                <li>{p.sharing.items.ai}</li>
                <li>{p.sharing.items.nominatim}</li>
                <li>{p.sharing.items.login}</li>
              </ul>
              <p>{p.sharing.transfer}</p>
            </>
          ),
        },
        {
          id: "retention",
          heading: p.retention.heading,
          body: (
            <>
              <p>{p.retention.body}</p>
            </>
          ),
        },
        {
          id: "rights",
          heading: p.rights.heading,
          body: (
            <>
              <p>
                {p.rights.before} <strong>{p.rights.lawNameBold}</strong>{" "}
                {p.rights.afterLawBeforeEmail}{" "}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> {p.rights.afterEmail}
              </p>
              <p>{p.rights.complaint}</p>
            </>
          ),
        },
        {
          id: "cookies",
          heading: p.cookies.heading,
          body: (
            <>
              <p>{p.cookies.session}</p>
              <p>{p.cookies.analytics}</p>
            </>
          ),
        },
        {
          id: "changes",
          heading: p.changes.heading,
          body: (
            <>
              <p>{p.changes.body}</p>
            </>
          ),
        },
      ]}
    />
  );
}
