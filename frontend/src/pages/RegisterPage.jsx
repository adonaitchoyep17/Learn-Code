import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { ACADEMIE_URL, OBJECTIVE_KEY } from "../api/config.js";
import PasswordField from "../components/PasswordField.jsx";
import Seo from "../components/Seo.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { authErrorMessage } from "../utils/authErrors.js";
import { safeNext } from "../utils/safeNext.js";

const OBJECTIVES = [
  { value: "", label: "Aucun pour le moment" },
  { value: "debuter", label: "Débuter en programmation" },
  { value: "progresser", label: "Progresser sur un langage" },
  { value: "projet", label: "Construire un projet personnel" },
  { value: "reconversion", label: "Préparer une reconversion" },
];

export default function RegisterPage() {
  const { user, ready, register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const nextParam = params.get("next");
  const nextPath = nextParam ? safeNext(nextParam) : "/tableau-de-bord";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [objective, setObjective] = useState("");
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  if (ready && user) {
    return <Navigate to={nextPath} replace />;
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await register({ name, email, password });
      if (objective) {
        try {
          localStorage.setItem(OBJECTIVE_KEY, objective);
        } catch {
          /* stockage indisponible */
        }
      }
      navigate(nextPath);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="auth-wrap">
      <Seo
        title="Inscription Learn & Code"
        description="Crée un compte Learn & Code pour suivre les cours de programmation, enregistrer tes leçons et tes quiz."
        path="/inscription"
        noindex
      />
      <section className="auth-card">
        <p className="pill">Cours de programmation</p>
        <h1>Inscription Learn & Code</h1>
        <p className="muted">
          Un compte pour les cours de programmation : tu suis tes leçons, tes quiz et ta progression
          dans le catalogue.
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
            describedBy="password-help"
          />
          <p id="password-help" className="field-help">
            Au moins 8 caractères, avec une lettre et un chiffre.
          </p>
          <label>
            Objectif (facultatif)
            <select
              name="objective"
              value={objective}
              onChange={(event) => setObjective(event.target.value)}
            >
              {OBJECTIVES.map((option) => (
                <option key={option.value || "none"} value={option.value}>
                  {option.label}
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
            {pending ? "Création…" : "Créer mon compte"}
          </button>
        </form>
        <p>
          Déjà inscrit ?{" "}
          <Link to={nextParam ? `/connexion?next=${encodeURIComponent(nextPath)}` : "/connexion"}>
            Se connecter
          </Link>
        </p>
        <p>
          Tu es élève au collège ou au lycée ?{" "}
          <a href={`${ACADEMIE_URL}/inscription`} rel="noopener noreferrer">
            Inscris-toi à L'Académie
          </a>
        </p>
      </section>
    </div>
  );
}
