import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { LEARNCODE_URL } from "../api/config.js";
import PasswordField from "../components/PasswordField.jsx";
import Seo from "../components/Seo.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { SITE_SLOGAN } from "../seo/site.js";
import { authErrorMessage } from "../utils/authErrors.js";
import { GRADE_OPTIONS, gradeNeedsSeries, seriesForGrade } from "../utils/grades.js";
import { safeHref } from "../utils/safeUrl.js";
import { safeNext } from "../utils/safeNext.js";

const COLLEGE = GRADE_OPTIONS.filter((option) => ["6e", "5e", "4e", "3e"].includes(option.value));
const LYCEE = GRADE_OPTIONS.filter((option) => ["2nde", "1ere", "terminale"].includes(option.value));

export default function RegisterPage() {
  const { user, ready, register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const nextParam = params.get("next");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [grade, setGrade] = useState("");
  const [series, setSeries] = useState("");
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);
  const learnCodeHref = `${safeHref(LEARNCODE_URL) || "https://learn-code.example"}/inscription`;

  function destination(selectedGrade) {
    const fallback = selectedGrade ? `/${selectedGrade}` : "/tableau-de-bord";
    return nextParam ? safeNext(nextParam, fallback) : fallback;
  }

  if (ready && user) {
    return <Navigate to={destination(user.grade)} replace />;
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError(null);
    if (!grade) {
      setError("Choisis ta classe pour t'inscrire à l'Académie.");
      return;
    }
    if (gradeNeedsSeries(grade) && !series) {
      setError("Choisis ta série pour t'inscrire en 2nde, 1re ou Terminale.");
      return;
    }
    setPending(true);
    try {
      const created = await register({
        name,
        email,
        password,
        grade,
        series: gradeNeedsSeries(grade) ? series : undefined,
      });
      navigate(destination(created?.grade || grade));
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="auth">
      <Seo
        title="Inscription Académie"
        description={`${SITE_SLOGAN}. Inscris-toi à l'Académie : révisions de la 6e à la Terminale, programme camerounais, leçons et quiz par classe.`}
        path="/inscription"
        noindex
      />
      <aside className="auth-aside">
        <p className="eyebrow">Académie · 6e à la Terminale</p>
        <h2>
          Bienvenue à <em>L'Académie</em>
        </h2>
        <p>{SITE_SLOGAN}</p>
        <p>Pour les élèves du collège et du lycée. Choisis ta classe, puis retrouve tes matières et tes quiz.</p>
        <ol className="auth-steps">
          <li><span className="n">1</span> Crée ton compte élève</li>
          <li><span className="n">2</span> Choisis ta classe, de la 6e à la Terminale</li>
          <li><span className="n">3</span> Suis tes leçons et tes quiz corrigés</li>
        </ol>
        <div className="ladder" aria-hidden="true">
          {GRADE_OPTIONS.map((option) => (
            <span key={option.value} className={grade === option.value ? "on" : undefined}>
              {option.registerLabel || option.label}
            </span>
          ))}
        </div>
      </aside>
      <section className="auth-card">
        <span className="badge">Inscription élève</span>
        <h1>Inscription à l'Académie</h1>
        <p className="muted">Pour les élèves du collège et du lycée. Choisis ta classe, puis retrouve tes matières et tes quiz.</p>
        <form className="form" onSubmit={onSubmit}>
          <label>
            Nom
            <input type="text" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} />
          </label>
          <label>
            Adresse e-mail
            <input type="email" name="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <PasswordField
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={8}
            describedBy="academy-password-help"
          />
          <p id="academy-password-help" className="field-help">Au moins 8 caractères, avec une lettre et un chiffre.</p>
          <fieldset className="grade-picker">
            <legend>
              Classe <span className="req">*</span>
            </legend>
            <div className="grade-row college">
              <small>Collège</small>
              {COLLEGE.map((option) => (
                <label key={option.value} className="grade-opt">
                  <input
                    type="radio"
                    name="grade"
                    value={option.value}
                    checked={grade === option.value}
                    onChange={() => setGrade(option.value)}
                    required
                  />
                  <span>{option.registerLabel || option.label}</span>
                </label>
              ))}
            </div>
            <div className="grade-row lycee">
              <small>Lycée</small>
              {LYCEE.map((option) => (
                <label key={option.value} className="grade-opt">
                  <input
                    type="radio"
                    name="grade"
                    value={option.value}
                    checked={grade === option.value}
                    onChange={() => setGrade(option.value)}
                    required
                  />
                  <span>{option.registerLabel || option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {gradeNeedsSeries(grade) ? (
            <fieldset className="grade-picker">
              <legend>
                Série <span className="req">*</span>
              </legend>
              <div className="grade-row lycee">
                {seriesForGrade(grade).map((option) => (
                  <label key={option.value} className="grade-opt">
                    <input
                      type="radio"
                      name="series"
                      value={option.value}
                      checked={series === option.value}
                      onChange={() => setSeries(option.value)}
                      required
                    />
                    <span>
                      {option.label} · {option.name}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
          {error ? (
            <p className="alert alert-error" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
            {pending ? "Création…" : "Créer mon compte Académie"}
          </button>
        </form>
        <div className="auth-links">
          <p>
            Déjà inscrit ?{" "}
            <Link to={nextParam ? `/connexion?next=${encodeURIComponent(destination(grade || undefined))}` : "/connexion"}>
              Se connecter
            </Link>
          </p>
          <p>
            Tu veux apprendre la programmation ?{" "}
            <a href={learnCodeHref} rel="noopener noreferrer">
              Inscris-toi à Learn & Code
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}
