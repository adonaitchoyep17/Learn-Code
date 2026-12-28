import { Link, useSearchParams } from "react-router";
import { LEARNCODE_URL } from "../api/config.js";
import { getAcademyOverview } from "../api/academy.js";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { absoluteUrl, SITE_DESCRIPTION, SITE_SLOGAN, siteUrl } from "../seo/site.js";
import { safeHref } from "../utils/safeUrl.js";

const SUBJECT_PILLS = [
  { slug: "maths", label: "Maths", className: "s-maths" },
  { slug: "svt", label: "SVT", className: "s-svt" },
  { slug: "fr", label: "Français", className: "s-fr" },
  { slug: "pc", label: "Physique", className: "s-pc" },
  { slug: "info", label: "Informatique", className: "s-info" },
  { slug: "ang", label: "Anglais", className: "s-ang" },
];

export default function HomePage() {
  const [params] = useSearchParams();
  const accountDeleted = params.get("compte") === "supprime";
  const { data, error, loading } = useAsync(() => getAcademyOverview(), [], "academy");
  const college = data?.levels.filter((level) => level.cycle === "college") || [];
  const lycee = data?.levels.filter((level) => level.cycle === "lycee") || [];
  const learnCodeHref = safeHref(LEARNCODE_URL) || "https://learn-code.example";

  return (
    <>
      {accountDeleted ? (
        <p className="alert alert-ok" role="status">
          Compte et données associées supprimés.
        </p>
      ) : null}
      <StatusMessage loading={loading} error={error} />
      {data ? (
        <>
          <Seo
            title="La réussite au bout des doigts"
            description={SITE_DESCRIPTION}
            path="/"
            jsonLd={[
              {
                "@context": "https://schema.org",
                "@type": "Organization",
                name: "L'Académie",
                url: siteUrl(),
                logo: absoluteUrl("/icon-512.png"),
                slogan: SITE_SLOGAN,
                description: SITE_DESCRIPTION,
              },
            ]}
          />

          <section className="hero">
            <div>
              <p className="eyebrow">Collège et lycée · programme camerounais</p>
              <h1>
                <span className="h1-a">L'Académie,</span>
                <span className="h1-b">
                  de la 6e à la{" "}
                  <span className="scribble">
                    Terminale
                    <svg viewBox="0 0 220 16" aria-hidden="true">
                      <path d="M4 11 C 50 3, 120 3, 214 10" />
                    </svg>
                  </span>
                </span>
              </h1>
              <p className="hero-slogan">{SITE_SLOGAN}</p>
              <p className="lede">{data.intro.replace(" :", "\u00a0:")}</p>
              <p className="rhythm">
                Choisis ta classe, puis une matière. Chaque parcours reprend le même rythme&nbsp;: leçons
                ordonnées, statut fait / à faire, quiz corrigé.
              </p>
              <div className="hero-actions">
                <Link className="btn btn-primary" to="/inscription">
                  Créer un compte élève
                </Link>
                <a className="btn btn-secondary" href={learnCodeHref} rel="noopener noreferrer">
                  Aller sur Learn & Code
                </a>
              </div>
              <div className="hero-tags tag-stack" aria-hidden="true">
                {SUBJECT_PILLS.map((item) => (
                  <span key={item.slug} className={`tag-pill ${item.className}`}>
                    <span className="dot" />
                    {item.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="ticket-wrap">
              <aside className="ticket">
                <div className="ticket-top">
                  <p className="ticket-kicker">Ton billet d'entrée</p>
                  <h2>Choisis ta classe</h2>
                </div>
                <div className="ticket-cycle">
                  <h3>Collège</h3>
                  <div className="class-tiles four">
                    {college.map((level) => (
                      <Link key={level.slug} className="class-tile t-college" to={`/${level.slug}`}>
                        <b>{level.label}</b>
                        <span>{level.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="ticket-cycle">
                  <h3>Lycée</h3>
                  <div className="class-tiles three">
                    {lycee.map((level) => (
                      <Link key={level.slug} className="class-tile t-lycee" to={`/${level.slug}`}>
                        <b>{level.label}</b>
                        <span>{level.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="ticket-perf" />
                <div className="ticket-foot">
                  <span>Leçons ordonnées · fait / à faire</span>
                  <strong>BEPC · Bac</strong>
                </div>
                <div className="sticker" aria-hidden="true">
                  <b>7</b>
                  classes au choix
                </div>
                <div className="float-chip" aria-hidden="true">
                  <span className="dot" />
                  Quiz corrigé
                </div>
              </aside>
            </div>
          </section>

          <section className="stats" aria-label="Chiffres de l'Académie">
            <div className="stat">
              <b>7</b>
              <span>classes, de la 6e à la Terminale</span>
            </div>
            <div className="stat">
              <b>6</b>
              <span>matières par classe</span>
            </div>
            <div className="stat">
              <b>2</b>
              <span>cycles&nbsp;: premier et second cycle</span>
            </div>
            <div className="stat">
              <b>1</b>
              <span>rythme&nbsp;: leçon, statut, quiz</span>
            </div>
          </section>

          <section className="section">
            <div className="section-head">
              <div>
                <p className="eyebrow">Choisir un niveau</p>
                <h2>
                  Ta classe, <em className="display-italic">ton parcours</em>
                </h2>
              </div>
              <p>Chaque classe regroupe ses matières, ses leçons ordonnées et ses quiz corrigés.</p>
            </div>

            <div className="cycle-head">
              <h3>Premier cycle</h3>
              <span className="badge badge-college">6e → 3e · BEPC</span>
              <span className="rule" />
            </div>
            <div className="class-grid college">
              {college.map((level) => (
                <ClassCard key={level.slug} level={level} />
              ))}
            </div>

            <div className="cycle-head">
              <h3>Second cycle</h3>
              <span className="badge badge-lycee">2nde → Terminale · Probatoire et Baccalauréat</span>
              <span className="rule" />
            </div>
            <div className="class-grid lycee">
              {lycee.map((level) => (
                <ClassCard key={level.slug} level={level} />
              ))}
            </div>
          </section>

          <section className="section">
            <div className="section-head">
              <div>
                <p className="eyebrow">Comment ça marche</p>
                <h2>
                  Le même rythme, <em className="display-italic">à chaque leçon</em>
                </h2>
              </div>
            </div>
            <div className="steps">
              <article className="step s-maths">
                <div className="num">01</div>
                <h3>Choisis ta classe</h3>
                <p>De la 6e à la Terminale, retrouve uniquement les matières et chapitres de ton niveau.</p>
              </article>
              <article className="step s-svt">
                <div className="num">02</div>
                <h3>Suis les leçons</h3>
                <p>Des leçons ordonnées par chapitre, avec un statut fait / à faire pour savoir où tu en es.</p>
              </article>
              <article className="step s-fr">
                <div className="num">03</div>
                <h3>Vérifie avec le quiz</h3>
                <p>Un quiz corrigé pour vérifier ce que tu as compris avant de passer à la suite.</p>
              </article>
            </div>
          </section>

          <section className="cta-band">
            <div>
              <h2>
                Prêt à <em className="display-italic">commencer</em> ?
              </h2>
              <p>Crée ton compte élève, choisis ta classe et suis ta progression matière par matière.</p>
            </div>
            <Link className="btn btn-lime" to="/inscription">
              Créer un compte élève
            </Link>
          </section>
        </>
      ) : null}
    </>
  );
}

function ClassCard({ level }) {
  const exam = level.slug === "3e" ? "BEPC" : level.slug === "terminale" ? "Bac" : null;
  return (
    <Link className={`class-card ${level.cycle === "lycee" ? "t-lycee" : "t-college"}`} to={`/${level.slug}`}>
      <div className="class-card-top">
        <span className="cycle">{level.cycleLabel}</span>
        <b>{level.label}</b>
      </div>
      <div className="class-card-body">
        <h4>{level.name}</h4>
        <p>{level.description}</p>
        <div className="class-card-foot">
          <span>
            {level.subjectCount || 6} matières
            {exam ? ` · ${exam}` : ""}
          </span>
          <span className="arrow" aria-hidden="true">
            →
          </span>
        </div>
      </div>
    </Link>
  );
}
