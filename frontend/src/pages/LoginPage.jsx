import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import PasswordField from "../components/PasswordField.jsx";
import Seo from "../components/Seo.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { ACADEMY_REGISTER_PATH, LEARN_REGISTER_PATH } from "../utils/academyCta.js";
import { authErrorMessage } from "../utils/authErrors.js";
import { safeNext } from "../utils/safeNext.js";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await login({ email, password });
      navigate(safeNext(params.get("next")));
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="auth-wrap">
      <Seo
        title="Connexion"
        description="Connecte-toi à Learn & Code pour suivre ta progression."
        path="/connexion"
        noindex
      />
      <section className="auth-card">
        <h1>Connexion</h1>
        <p className="muted">Entre ton e-mail et ton mot de passe pour accéder à ton tableau de bord.</p>
        <form className="form" onSubmit={onSubmit}>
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
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error ? (
            <p className="alert alert-error" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? "Connexion…" : "Se connecter"}
          </button>
        </form>
        <p>
          Pas encore de compte Learn & Code ?{" "}
          <Link to={LEARN_REGISTER_PATH}>Créer un compte</Link>
        </p>
        <p>
          Tu es élève au collège ou au lycée ?{" "}
          <Link to={ACADEMY_REGISTER_PATH}>Inscris-toi à l'Académie</Link>
        </p>
      </section>
    </div>
  );
}
