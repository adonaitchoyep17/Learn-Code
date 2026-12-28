import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import PasswordField from "../components/PasswordField.jsx";
import Seo from "../components/Seo.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { SITE_SLOGAN } from "../seo/site.js";
import { authErrorMessage } from "../utils/authErrors.js";
import { safeNext } from "../utils/safeNext.js";

export default function LoginPage() {
  const { login, verifyTwoFactor } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [twoFactorToken, setTwoFactorToken] = useState("");
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      if (twoFactorToken) {
        await verifyTwoFactor({ twoFactorToken, code });
        navigate(safeNext(params.get("next")));
        return;
      }
      const data = await login({ email, password });
      if (data?.requiresTwoFactor) {
        setTwoFactorToken(data.twoFactorToken);
        return;
      }
      navigate(safeNext(params.get("next")));
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="auth">
      <Seo title="Connexion" description={`${SITE_SLOGAN}. Connecte-toi à L'Académie pour suivre ta progression.`} path="/connexion" noindex />
      <aside className="auth-aside">
        <p className="eyebrow">Espace élève</p>
        <h2>
          Content de te <em>revoir</em>
        </h2>
        <p>{SITE_SLOGAN}</p>
      </aside>
      <section className="auth-card">
        <h1>Connexion</h1>
        <p className="muted">Entre ton e-mail et ton mot de passe pour accéder à ton tableau de bord.</p>
        <form className="form" onSubmit={onSubmit}>
          {twoFactorToken ? (
            <label>
              Code de vérification
              <input
                type="text"
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                required
              />
            </label>
          ) : (
            <>
              <label>
                Adresse e-mail
                <input type="email" name="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </label>
              <PasswordField
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </>
          )}
          {error ? (
            <p className="alert alert-error" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
            {pending ? "Connexion…" : twoFactorToken ? "Valider le code" : "Se connecter"}
          </button>
        </form>
        <p className="auth-links">
          Pas encore de compte ? <Link to="/inscription">Créer un compte</Link>
        </p>
      </section>
    </div>
  );
}
