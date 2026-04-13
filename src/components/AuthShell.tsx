import Link from 'next/link';
import type { ReactNode } from 'react';

// ============================================================================
// Props pentru shell-ul de autentificare.
// Acest container este folosit atât pentru login, cât și pentru register.
// ==========================================================================
type Props = {
  eyebrow: string;
  title: string;
  description: string;
  footerText: string;
  footerLinkHref: string;
  footerLinkLabel: string;
  children: ReactNode;
};

// ============================================================================
// AuthShell
// ----------------------------------------------------------------------------
// O componentă pur de prezentare care oferă:
//   - același layout pentru login/register;
//   - un loc clar pentru formular;
//   - o zonă de explicații și credențiale demo.
//
// În această versiune, afișăm mai multe conturi demo pentru a putea testa rapid
// comportamentul diferențiat al rolurilor.
// ==========================================================================
export function AuthShell({
  eyebrow,
  title,
  description,
  footerText,
  footerLinkHref,
  footerLinkLabel,
  children,
}: Props) {
  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="auth-hero__content">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p>{description}</p>

          <div className="auth-demo">
            <strong>Conturi demo</strong>
            <p>
              <b>demo</b> / demo1234 — owner pe proiectele demo
            </p>
            <p>
              <b>admin</b> / admin1234 — admin global
            </p>
            <p>
              <b>editor_demo</b> / editor1234 — editor pe proiecte demo selectate
            </p>
            <p>
              <b>viewer_demo</b> / viewer1234 — viewer pe un proiect demo
            </p>
          </div>
        </div>
      </section>

      <section className="auth-panel panel">
        {children}

        <p className="auth-footer">
          {footerText} <Link href={footerLinkHref}>{footerLinkLabel}</Link>
        </p>
      </section>
    </div>
  );
}
