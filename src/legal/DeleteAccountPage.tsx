import { Link } from "react-router-dom";
import { getToken } from "../api/session";
import { useTranslation } from "../i18n/LanguageProvider";
import { CONTACT_EMAIL } from "../site/SiteFooter";
import { LegalLayout } from "./LegalLayout";

/**
 * Cómo eliminar la cuenta. Google Play exige una dirección pública, que se
 * pueda leer sin la app y sin iniciar sesión, con los pasos, qué se borra y
 * qué se conserva. El borrado en sí es DELETE /api/users/me, desde el perfil.
 */
export function DeleteAccountPage() {
  const { t } = useTranslation();
  const d = t.legal.deleteAccount;
  const loggedIn = Boolean(getToken());

  return (
    <LegalLayout
      title={d.pageTitle}
      description={d.metaDescription}
      path="/eliminar-cuenta"
      lastUpdated={d.lastUpdated}
      summary={d.summary}
      sections={[
        {
          id: "app",
          heading: d.app.heading,
          body: (
            <ol>
              <li>{d.app.steps.open}</li>
              <li>{d.app.steps.tap}</li>
              <li>{d.app.steps.confirm}</li>
            </ol>
          ),
        },
        {
          id: "web",
          heading: d.web.heading,
          body: (
            <>
              <p>{d.web.intro}</p>
              {/* Con sesión, /login redirige al mapa: se va derecho al botón. */}
              {loggedIn ? (
                <p>
                  <Link to="/profile#eliminar">{d.web.signedInLink}</Link>
                </p>
              ) : (
                <ol>
                  <li>
                    <Link to="/login">{d.web.loginLink}</Link>
                    {d.web.loginAfter}
                  </li>
                  <li>{d.web.open}</li>
                  <li>{d.web.tap}</li>
                </ol>
              )}
            </>
          ),
        },
        {
          id: "email",
          heading: d.email.heading,
          body: (
            <p>
              {d.email.before}{" "}
              <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(d.email.subject)}`}>
                {CONTACT_EMAIL}
              </a>{" "}
              {d.email.after}
            </p>
          ),
        },
        {
          id: "deleted",
          heading: d.deleted.heading,
          body: (
            <ul>
              <li>{d.deleted.items.account}</li>
              <li>{d.deleted.items.vehicles}</li>
              <li>{d.deleted.items.history}</li>
              <li>{d.deleted.items.contributions}</li>
            </ul>
          ),
        },
        {
          id: "kept",
          heading: d.kept.heading,
          body: (
            <>
              <p>{d.kept.body}</p>
              <p>
                {d.kept.privacyBefore} <Link to="/privacidad">{d.kept.privacyLink}</Link>
                {d.kept.privacyAfter}
              </p>
            </>
          ),
        },
        {
          id: "partial",
          heading: d.partial.heading,
          body: <p>{d.partial.body}</p>,
        },
      ]}
    />
  );
}
