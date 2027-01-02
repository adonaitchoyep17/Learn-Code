import { useEffect, useState } from "react";
import { canModerate } from "./adminAccess.js";
import { apiRequest, getToken, setToken } from "./api.js";

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [reports, setReports] = useState([]);
  const [suspended, setSuspended] = useState([]);
  const [log, setLog] = useState([]);

  async function loadModeration() {
    const [reportPayload, suspendedPayload, logPayload] = await Promise.all([
      apiRequest("/admin/chat/reports", { auth: true }),
      apiRequest("/admin/chat/suspended", { auth: true }),
      apiRequest("/admin/chat/log", { auth: true }),
    ]);
    setReports(reportPayload.data || []);
    setSuspended(suspendedPayload.data || []);
    setLog(logPayload.data || []);
  }

  useEffect(() => {
    if (!getToken()) {
      setReady(true);
      return undefined;
    }
    apiRequest("/auth/me", { auth: true })
      .then(async (payload) => {
        if (!canModerate(payload.user)) {
          setToken(null);
          setError("Ce compte n'a pas accès à la modération.");
          return;
        }
        setUser(payload.user);
        await loadModeration();
      })
      .catch(() => setToken(null))
      .finally(() => setReady(true));
    return undefined;
  }, []);

  async function onLogin(event) {
    event.preventDefault();
    setError("");
    try {
      const payload = await apiRequest("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      if (payload.requiresTwoFactor) {
        setError("La double authentification doit être terminée avant la modération.");
        return;
      }
      if (!canModerate(payload.user)) {
        setError("Ce compte n'a pas accès à la modération.");
        return;
      }
      setToken(payload.token);
      setUser(payload.user);
      await loadModeration();
    } catch (err) {
      setError(err.message);
    }
  }

  async function run(action) {
    setError("");
    try {
      await action();
      await loadModeration();
    } catch (err) {
      setError(err.message);
    }
  }

  function logout() {
    setToken(null);
    setUser(null);
    setReports([]);
    setSuspended([]);
    setLog([]);
  }

  if (!ready) return <p className="page">Chargement…</p>;

  if (!user) {
    return (
      <main className="page login">
        <img src="/logo.svg" alt="" width="42" height="42" />
        <p className="eyebrow">Administration</p>
        <h1>Modération du chat</h1>
        <p>Connexion réservée aux comptes admin de L'Académie.</p>
        <form onSubmit={onLogin}>
          <label>
            Adresse e-mail
            <input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label>
            Mot de passe
            <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </label>
          {error ? <p className="alert" role="alert">{error}</p> : null}
          <button type="submit">Se connecter</button>
        </form>
      </main>
    );
  }

  return (
    <main className="page">
      <header className="top">
        <div>
          <p className="eyebrow">Administration</p>
          <h1>Modération du chat</h1>
          <p>Signalements, messages et comptes suspendus. Chaque action est journalisée.</p>
        </div>
        <button type="button" className="secondary" onClick={logout}>Déconnexion</button>
      </header>

      {error ? <p className="alert" role="alert">{error}</p> : null}

      <section>
        <h2>Signalements ouverts</h2>
        {reports.length === 0 ? <p>Aucun signalement en attente.</p> : null}
        <ul>
          {reports.map((report) => (
            <li key={report.id}>
              <p><strong>{report.message.senderName}</strong> · signalé par {report.reporterName}</p>
              <p>{report.message.body || "Message déjà supprimé."}</p>
              <p className="muted">Motif : {report.reason}</p>
              <div className="actions">
                <button type="button" className="secondary" onClick={() => run(() => apiRequest(`/admin/chat/messages/${report.message.id}/hide`, { method: "POST", auth: true }))}>Masquer</button>
                <button type="button" className="secondary" onClick={() => run(() => apiRequest(`/admin/chat/messages/${report.message.id}`, { method: "DELETE", auth: true }))}>Supprimer</button>
                <button type="button" onClick={() => run(() => apiRequest(`/admin/chat/users/${report.message.senderId}/suspend`, { method: "POST", auth: true }))}>Suspendre le compte</button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Comptes suspendus</h2>
        {suspended.length === 0 ? <p>Aucun compte suspendu.</p> : null}
        <ul>
          {suspended.map((account) => (
            <li key={account.id}>
              <span>{account.displayName}</span>
              <button type="button" className="secondary" onClick={() => run(() => apiRequest(`/admin/chat/users/${account.id}/unsuspend`, { method: "POST", auth: true }))}>Réactiver</button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Journal de modération</h2>
        {log.length === 0 ? <p>Aucune action de modération pour le moment.</p> : null}
        <ul>
          {log.map((entry) => (
            <li key={entry.id}><strong>{entry.action}</strong> · {entry.actorName} · {entry.detail}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}
