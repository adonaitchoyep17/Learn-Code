import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import {
  blockPeer,
  getChatPeers,
  getChatRoom,
  getDirectMessages,
  getRoomMessages,
  reportMessage,
  sendDirectMessage,
  sendRoomMessage,
  unblockPeer,
} from "../api/chat.js";
import Seo from "../components/Seo.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { visibleChatBody } from "../utils/chatText.js";

function mergeMessages(current, incoming) {
  const seen = new Set(current.map((item) => item.id));
  const next = [...current];
  for (const item of incoming) {
    if (!seen.has(item.id)) next.push(item);
  }
  return next;
}

export default function ChatPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("salon");
  const [room, setRoom] = useState(null);
  const [rules, setRules] = useState([]);
  const [pollMs, setPollMs] = useState(4000);
  const [maxLength, setMaxLength] = useState(500);
  const [messages, setMessages] = useState([]);
  const [peers, setPeers] = useState([]);
  const [peerId, setPeerId] = useState(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const lastId = useRef(0);
  const selectedPeer = useMemo(
    () => peers.find((peer) => peer.id === peerId) || null,
    [peers, peerId],
  );

  useEffect(() => {
    let cancelled = false;
    getChatRoom()
      .then((payload) => {
        if (cancelled) return;
        setRoom(payload.room);
        setRules(payload.rules || []);
        setPollMs(payload.pollMs || 4000);
        setMaxLength(payload.maxLength || 500);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    getChatPeers()
      .then((payload) => {
        if (!cancelled) setPeers(payload.data || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    lastId.current = 0;
    setMessages([]);
    if (tab === "prives" && !peerId) return undefined;

    let stopped = false;
    async function pull() {
      if (document.visibilityState === "hidden") return;
      try {
        const payload =
          tab === "prives"
            ? await getDirectMessages(peerId, lastId.current)
            : await getRoomMessages(lastId.current);
        if (stopped) return;
        const incoming = payload.data || [];
        if (incoming.length) {
          lastId.current = incoming[incoming.length - 1].id;
          setMessages((current) => mergeMessages(current, incoming));
        }
      } catch (err) {
        if (!stopped) setError(err.message);
      }
    }

    pull();
    const timer = window.setInterval(pull, pollMs);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [tab, peerId, pollMs]);

  async function onSend(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const payload =
        tab === "prives"
          ? await sendDirectMessage(peerId, draft)
          : await sendRoomMessage(draft);
      setDraft("");
      if (payload.message) {
        lastId.current = Math.max(lastId.current, payload.message.id);
        setMessages((current) => mergeMessages(current, [payload.message]));
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function onReport(message) {
    const reason = window.prompt("Pourquoi signales-tu ce message ?");
    if (!reason) return;
    setError("");
    try {
      await reportMessage(message.id, reason);
      setNotice("Signalement envoyé. Un modérateur va le lire.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function onToggleBlock() {
    if (!selectedPeer) return;
    setError("");
    try {
      if (selectedPeer.blocked) await unblockPeer(selectedPeer.id);
      else await blockPeer(selectedPeer.id);
      const payload = await getChatPeers();
      setPeers(payload.data || []);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <Seo title="Chat de classe" description="Salon et messages privés de L'Académie." path="/chat" noindex />
      <div className="chat-page">
        <header className="chat-head">
          <div>
            <p className="eyebrow">Chat</p>
            <h1>{room ? `Salon ${room.label}` : "Chat de classe"}</h1>
            <p>Texte seul, entre élèves de la même classe. Un modérateur peut intervenir.</p>
          </div>
          {user?.role === "admin" ? (
            <Link className="btn btn-secondary" to="/admin/chat">
              Modération
            </Link>
          ) : null}
        </header>

        <section className="chat-rules" aria-labelledby="chat-rules-title">
          <h2 id="chat-rules-title">Règles du chat</h2>
          <ul>
            {rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>

        <div className="chat-tabs" role="tablist" aria-label="Espaces du chat">
          <button type="button" role="tab" aria-selected={tab === "salon"} onClick={() => setTab("salon")}>
            Salon
          </button>
          <button type="button" role="tab" aria-selected={tab === "prives"} onClick={() => setTab("prives")}>
            Messages privés
          </button>
        </div>

        {error ? <p className="chat-alert" role="alert">{error}</p> : null}
        {notice ? <p className="chat-notice" role="status">{notice}</p> : null}

        <div className={`chat-layout ${tab === "prives" ? "with-peers" : ""}`}>
          {tab === "prives" ? (
            <aside className="chat-peers" aria-label="Élèves de la classe">
              {peers.length === 0 ? <p>Aucun autre élève dans ta classe pour le moment.</p> : null}
              {peers.map((peer) => (
                <button
                  key={peer.id}
                  type="button"
                  className={peer.id === peerId ? "active" : ""}
                  onClick={() => setPeerId(peer.id)}
                >
                  {peer.displayName}
                  {peer.blocked ? " · bloqué" : ""}
                </button>
              ))}
            </aside>
          ) : null}

          <section className="chat-thread" aria-live="polite">
            {tab === "prives" && !selectedPeer ? (
              <p className="chat-empty">Choisis un camarade pour ouvrir la conversation.</p>
            ) : (
              <ol>
                {messages.map((message) => (
                  <li key={message.id} className={message.mine ? "mine" : ""}>
                    <strong>{message.mine ? "Toi" : message.author.displayName}</strong>
                    <p>{visibleChatBody(message)}</p>
                    {!message.mine && !message.hidden ? (
                      <button type="button" className="chat-report" onClick={() => onReport(message)}>
                        Signaler
                      </button>
                    ) : null}
                  </li>
                ))}
              </ol>
            )}

            {tab === "prives" && selectedPeer ? (
              <button type="button" className="btn btn-secondary" onClick={onToggleBlock}>
                {selectedPeer.blocked ? "Débloquer" : "Bloquer"} {selectedPeer.displayName}
              </button>
            ) : null}

            {(tab === "salon" || selectedPeer) && (
              <form className="chat-compose" onSubmit={onSend}>
                <label htmlFor="chat-draft">Ton message</label>
                <textarea
                  id="chat-draft"
                  value={draft}
                  maxLength={maxLength}
                  rows={3}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Écris un message sans lien ni information personnelle."
                />
                <div className="chat-compose-bar">
                  <span>
                    {draft.length}/{maxLength}
                  </span>
                  <button className="btn btn-lime" type="submit" disabled={!draft.trim() || (tab === "prives" && !peerId)}>
                    Envoyer
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
