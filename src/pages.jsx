import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, BookOpen, ChevronLeft, Clock, FileText, Users } from "lucide-react";
import { COURSES, thumb, levelClass } from "./data.js";
import { useAuth } from "./auth.jsx";

const CODE = `&:after {
  content: '';
  display: block;
  position: absolute;
  left: -150px;
  top: 0;
  height: 100%;
  width: 150px;
  background: linear-gradient(to right, #f59e0b, #ea580c);
  animation: load 2s infinite;
}`;

function CourseCard({ c }) {
  const { user, enrolled, toggleEnroll } = useAuth();
  const nav = useNavigate();
  const done = enrolled.includes(c.id);
  const enroll = () => (user ? toggleEnroll(c.id) : nav("/inscription"));
  return (
    <article className="card course">
      <div className="thumb" style={thumb(c)}>
        <span className="pill-dark">{c.icon} {c.cat}</span>
        <span className={`lvl ${levelClass(c.level)}`}>{c.level}</span>
      </div>
      <div className="body">
        <h3>{c.title}</h3>
        <p className="muted">{c.text}</p>
        <div className="meta"><span><Clock size={14} /> {c.weeks} semaines</span><span className="amber"><Users size={14} /> {done ? 1 : 0}</span></div>
        <div className="actions">
          <Link className="btn slate" to={`/cours/${c.id}`}>Explorer</Link>
          <button className="btn amberbtn" onClick={enroll}>{done ? "Inscrit ✓" : "S'inscrire"}</button>
        </div>
      </div>
    </article>
  );
}

export function Home() {
  return (
    <>
      <section className="hero">
        <span className="pill-glow">🚀 Plateforme d'Apprentissage Nouvelle Génération</span>
        <h1><span className="grad">Toujours prêt à relever des défis et à coder le futur</span><br />Avec Learn&amp;Code</h1>
        <p className="lead">Maîtrisez les technologies de demain avec nos cours interactifs, obtenez des certifications reconnues et propulsez votre carrière dans l'univers du développement et de l'innovation technologique.</p>
        <pre className="codebox" aria-hidden="true">{CODE}</pre>
        <div className="cta">
          <Link className="btn amberbtn big" to="/inscription">Commencer l'aventure <ArrowRight size={16} /></Link>
          <button className="btn outline big" onClick={() => document.getElementById("cours").scrollIntoView({ behavior: "smooth" })}><BookOpen size={16} /> Découvrir les cours</button>
        </div>
      </section>
      <section id="cours" className="wrap courses">
        <h2 className="grad center">Nos Formations d'Excellence</h2>
        <p className="muted center sub">Découvrez nos cours conçus par des experts pour vous propulser vers l'excellence technologique.</p>
        <div className="grid">{COURSES.map((c) => <CourseCard key={c.id} c={c} />)}</div>
      </section>
    </>
  );
}

export function Course() {
  const { id } = useParams();
  const c = COURSES.find((x) => x.id === id);
  const [quiz, setQuiz] = useState(false);
  if (!c) return <main className="wrap narrow"><Link className="btn slate" to="/"><ChevronLeft size={16} /> Retour aux cours</Link><p className="muted" style={{ marginTop: 24 }}>Ce cours n'existe pas.</p></main>;
  return (
    <main className="wrap narrow">
      <Link className="btn slate" to="/"><ChevronLeft size={16} /> Retour aux cours</Link>
      <div className="card detail">
        <div className="banner" style={thumb(c)}>
          <div><span className="chip amberchip">{c.cat}</span><span className="chip bluechip">{c.level}</span></div>
          <h1>{c.title}</h1>
        </div>
        <div className="inner">
          <p className="desc">{c.text}</p>
          <div className="stats">
            <div className="stat orange"><b><Clock size={18} /> Durée</b><span>{c.weeks} semaines</span></div>
            <div className="stat blue"><b><Users size={18} /> Étudiants</b><span>0</span></div>
          </div>
          <h2>Programme du Cours</h2>
          {c.modules ? c.modules.map((m, i) => (
            <div className="module" key={m.title}>
              <span className="num">{i + 1}</span>
              <div>
                <h3>{m.title}</h3>
                <p>{m.text}</p>
                <b className="amber">Ressources :</b>
                <ul>{m.links.map(([t, u]) => <li key={u}><FileText size={14} /> <a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ul>
              </div>
            </div>
          )) : <p className="muted">Le programme détaillé de ce cours sera bientôt disponible.</p>}
        </div>
      </div>
      {c.modules && (
        <div className="center" style={{ margin: "32px 0 64px" }}>
          <button className="btn green big" onClick={() => setQuiz(true)}>🚀 Réussir le Quiz Final</button>
          {quiz && <p className="muted" style={{ marginTop: 16 }}>Le quiz final arrive bientôt.</p>}
        </div>
      )}
    </main>
  );
}

export function AuthPage({ mode }) {
  const signup = mode === "signup";
  const { signUp, logIn } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    const res = signup ? signUp(f.name, f.email) : logIn(f.email);
    if (res) setErr(res); else nav("/");
  };
  return (
    <main className="authpage">
      <Link to="/" aria-label="Accueil"><span className="logo big-logo">LEARN &amp;<br />CODE</span></Link>
      <h1 className="grad">{signup ? "Rejoignez Learn&Code" : "Bon retour !"}</h1>
      <p className="muted">{signup ? "Créez votre compte pour accéder aux formations d'excellence" : "Connectez-vous pour continuer votre apprentissage"}</p>
      <form className="card authcard" onSubmit={submit}>
        {signup && <label>Nom complet<input required value={f.name} onChange={set("name")} placeholder="Votre nom complet" /></label>}
        <label>E-mail<input required type="email" value={f.email} onChange={set("email")} placeholder="votre.email@exemple.com" /></label>
        <label>Mot de passe<input required type="password" minLength={8} value={f.password} onChange={set("password")} placeholder="8 caractères minimum" /></label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn amberbtn block" type="submit">{signup ? "Créer mon compte" : "Se connecter"}</button>
        <p className="muted center">{signup ? <>Déjà un compte ? <Link to="/connexion">Se connecter</Link></> : <>Pas encore de compte ? <Link to="/inscription">Créer un compte</Link></>}</p>
      </form>
      <Link className="muted back" to="/">← Retour à l'accueil</Link>
    </main>
  );
}
