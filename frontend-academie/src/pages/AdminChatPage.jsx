import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router";
import {
  deleteAdminMessage,
  getAdminChatLog,
  getAdminReports,
  hideAdminMessage,
  suspendAdminUser,
} from "../api/chat.js";
import Seo from "../components/Seo.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminChatPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [log, setLog] = useState([]);
  const [error, setError] = useState("");

  async function reload() {
    const [reportPayload, logPayload] = await Promise.all([getAdminReports(), getAdminChatLog()]);
    setReports(reportPayload.data || []);
    setLog(logPayload.data || []);
  }

  useEffect(() => {
    if (user?.role !== "admin") return undefined;
    reload().catch((err) => setError(err.message));
    return undefined;
  }, [user?.role]);

  if (user && user.role !== "admin") {
    return <Navigate to="/chat" replace />;
  }

  async function run(action) {
    setError("");
    try {
      await action();
      await reload();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <Seo title="Modération du chat" description="Espace de modération du chat." path="/admin/chat" noindex />
      <div className="chat-page">
        <header className="chat-head">
          <div>
            <p className="eyebrow">Administration</p>
            <h1>Modération du chat</h1>
            <p>Signalements, messages masqués et comptes suspendus. Chaque action est journalisée.</p>
          </div>
          <Link className="btn btn-secondary" to="/chat">
            Retour au chat
          </Link>
        </header>

        {error ? <p className="chat-alert" role="alert">{error}</p> : null}

        <section className="chat-admin">
          <h2>Signalements ouverts</h2>
          {reports.length === 0 ? <p>Aucun signalement en attente.</p> : null}
          <ul>
            {reports.map((report) => (
              <li key={report.id}>
                <p>
                  <strong>{report.message.senderName}</strong> · signalé par {report.reporterName}
                </p>
                <p>{report.message.body || "Message déjà supprimé."}</p>
                <p className="chat-reason">Motif : {report.reason}</p>
                <div className="chat-admin-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => run(() => hideAdminMessage(report.message.id))}>
                    Masquer
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => run(() => deleteAdminMessage(report.message.id))}>
                    Supprimer
                  </button>
                  <button type="button" className="btn btn-lime" onClick={() => run(() => suspendAdminUser(report.message.senderId))}>
                    Suspendre le compte
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="chat-admin">
          <h2>Journal de modération</h2>
          {log.length === 0 ? <p>Aucune action de modération pour le moment.</p> : null}
          <ul>
            {log.map((entry) => (
              <li key={entry.id}>
                <strong>{entry.action}</strong> · {entry.actorName} · {entry.detail}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
