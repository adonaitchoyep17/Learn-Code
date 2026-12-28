import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { accountDeleteErrorMessage } from "../api/accountErrors.js";
import { useAuth } from "../context/AuthContext.jsx";
import PasswordField from "./PasswordField.jsx";

export default function DeleteAccountPanel() {
  const { deleteAccount, clearSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!leaving) return;
    if (location.pathname === "/" && location.search.includes("compte=supprime")) {
      clearSession();
    }
  }, [leaving, location.pathname, location.search, clearSession]);

  function reset() {
    setOpen(false);
    setConfirmed(false);
    setPassword("");
    setError(null);
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError(null);
    if (!confirmed) {
      setError("Coche la confirmation pour supprimer le compte.");
      return;
    }
    setPending(true);
    try {
      await deleteAccount({ password });
      setLeaving(true);
      navigate("/?compte=supprime", { replace: true });
    } catch (err) {
      setError(accountDeleteErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="account-danger">
      <h2>Supprimer mon compte</h2>
      <p>
        Cette action efface ton compte, ta progression et tes quiz. Elle est définitive.
      </p>
      {open ? (
        <form className="form" onSubmit={onSubmit}>
          <label className="confirm-check">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            Je confirme la suppression définitive de mon compte.
          </label>
          <PasswordField
            label="Mot de passe"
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
          <div className="row-actions">
            <button type="submit" className="btn btn-danger" disabled={pending}>
              Supprimer définitivement
            </button>
            <button type="button" className="btn btn-secondary" onClick={reset} disabled={pending}>
              Annuler
            </button>
          </div>
        </form>
      ) : (
        <button type="button" className="btn btn-danger" onClick={() => setOpen(true)}>
          Supprimer mon compte
        </button>
      )}
    </section>
  );
}
