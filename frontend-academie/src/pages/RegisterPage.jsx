import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { LEARNCODE_URL } from "../api/config.js";
import PasswordField from "../components/PasswordField.jsx";
import Seo from "../components/Seo.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { authErrorMessage } from "../utils/authErrors.js";
import { GRADE_OPTIONS } from "../utils/grades.js";
import { safeNext } from "../utils/safeNext.js";

export default function RegisterPage() {
  const { user, ready, register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const nextParam = params.get("next");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [grade, setGrade] = useState("");
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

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
    setPending(true);
    try {
      const created = await register({ name, email, password, grade });
      navigate(destination(created?.grade || grade));
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="auth-wrap">
      <Seo
        title="Inscription Académie"
        description="Inscris-toi à l'Académie : révisions de la 6e à la Terminale, programme camerounais, leçons et quiz par classe."
        path="/inscription"
        noindex
      />
      <section className="auth-card auth-card-academie">
        <p className="pill">Académie · 6e à la Terminale</p>
        <h1>Inscription à l'Académie</h1>
        <p className="muted">
          Pour les élèves du collège et du lycée. Choisis ta classe, puis retrouve tes matières et
          tes quiz.
        </p>
        <form className="form" onSubmit={onSubmit}>
          <label>
            Nom
            <input
              type="text"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              minLength={2}
            />
          </label>
          <label>
            Adresse e-mail
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <PasswordField
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={8}
            describedBy="academy-password-help"
          />
          <p id="academy-password-help" className="field-help">
            Au moins 8 caractères, avec une lettre et un chiffre.
          </p>
          <label>
            Classe
            <select
              name="grade"
              value={grade}
              onChange={(event) => setGrade(event.target.value)}
              required
              aria-required="true"
            >
              <option value="">Choisis ta classe</option>
              {GRADE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.registerLabel || option.label}
                </option>
              ))}
            </select>
          </label>
          {error ? (
            <p className="alert alert-error" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? "Création…" : "Créer mon compte Académie"}
          </button>
        </form>
        <p>
          Déjà inscrit ?{" "}
          <Link
            to={
              nextParam
                ? `/connexion?next=${encodeURIComponent(destination(grade || undefined))}`
                : "/connexion"
            }
          >
            Se connecter
          </Link>
        </p>
        <p>
          Tu veux apprendre la programmation ?{" "}
          <a href={`${LEARNCODE_URL}/inscription`} rel="noopener noreferrer">
            Inscris-toi à Learn & Code
          </a>
        </p>
      </section>
    </div>
  );
}
