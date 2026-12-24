import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { api } from "./api.js";
import { useAuth } from "./auth.jsx";

const EMPTY = { slug: "", title: "", category: "", icon: "🎯", level: "Débutant", weeks: 4, description: "", image: "", hue: 215, published: true, modules: [] };

function Dashboard() {
  const [s, setS] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { api("/admin/stats").then(setS).catch((e) => setErr(e.message)); }, []);
  if (err) return <p className="err">{err}</p>;
  if (!s) return <p className="muted">Chargement…</p>;
  return (
    <>
      <div className="statgrid">
        {[["Utilisateurs", s.users], ["Cours", s.courses], ["Inscriptions", s.enrollments]].map(([l, v]) => (
          <div className="card kpi" key={l}><span className="muted">{l}</span><b>{v}</b></div>
        ))}
      </div>
      <h3 className="h3">Cours les plus suivis</h3>
      <div className="card">{s.top.map((t) => <div className="line" key={t.title}><span>{t.title}</span><b className="amber">{t.students}</b></div>)}</div>
    </>
  );
}

function CourseForm({ initial, onDone }) {
  const [c, setC] = useState(initial);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const edit = (fn) => { const n = structuredClone(c); fn(n); setC(n); };
  const set = (k, num) => (e) => edit((n) => { n[k] = e.target.type === "checkbox" ? e.target.checked : num ? Number(e.target.value) : e.target.value; });
  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try { await api(c.id ? `/admin/courses/${c.id}` : "/admin/courses", { method: c.id ? "PUT" : "POST", body: c }); onDone(); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  };
  return (
    <form className="card form2" onSubmit={save}>
      <h3 className="h3">{c.id ? "Modifier le cours" : "Nouveau cours"}</h3>
      <div className="g2">
        <label>Titre<input required value={c.title} onChange={set("title")} /></label>
        <label>Identifiant (slug)<input required value={c.slug} onChange={set("slug")} placeholder="intro-web" /></label>
        <label>Catégorie<input required value={c.category} onChange={set("category")} /></label>
        <label>Icône (emoji)<input value={c.icon} onChange={set("icon")} maxLength={8} /></label>
        <label>Niveau<select value={c.level} onChange={set("level")}><option>Débutant</option><option>Intermédiaire</option><option>Avancé</option></select></label>
        <label>Durée (semaines)<input type="number" min="1" max="52" value={c.weeks} onChange={set("weeks", true)} /></label>
        <label>Image (URL ou /chemin)<input value={c.image ?? ""} onChange={set("image")} placeholder="https://… ou /images/cours.jpg" /></label>
        <label>Teinte du dégradé (0-360)<input type="number" min="0" max="360" value={c.hue} onChange={set("hue", true)} /></label>
      </div>
      <label>Description<textarea required rows={3} value={c.description} onChange={set("description")} /></label>
      <label className="check"><input type="checkbox" checked={c.published} onChange={set("published")} /> Publié (visible sur le site)</label>

      <h3 className="h3">Programme</h3>
      {c.modules.map((m, i) => (
        <div className="modbox" key={i}>
          <div className="row2"><b>Module {i + 1}</b><button type="button" className="btn slate sm" onClick={() => edit((n) => n.modules.splice(i, 1))}>Retirer</button></div>
          <label>Titre<input required value={m.title} onChange={(e) => edit((n) => { n.modules[i].title = e.target.value; })} /></label>
          <label>Description<textarea rows={2} value={m.description} onChange={(e) => edit((n) => { n.modules[i].description = e.target.value; })} /></label>
          {m.resources.map((x, j) => (
            <div className="resrow" key={j}>
              <input required placeholder="Titre" value={x.title} onChange={(e) => edit((n) => { n.modules[i].resources[j].title = e.target.value; })} />
              <input required type="url" placeholder="https://…" value={x.url} onChange={(e) => edit((n) => { n.modules[i].resources[j].url = e.target.value; })} />
              <button type="button" className="btn slate sm" onClick={() => edit((n) => n.modules[i].resources.splice(j, 1))} aria-label="Retirer la ressource">✕</button>
            </div>
          ))}
          <button type="button" className="btn outline sm" onClick={() => edit((n) => n.modules[i].resources.push({ title: "", url: "" }))}>+ Ressource</button>
        </div>
      ))}
      <button type="button" className="btn outline" onClick={() => edit((n) => n.modules.push({ title: "", description: "", resources: [] }))}>+ Ajouter un module</button>

      {err && <p className="err" role="alert">{err}</p>}
      <div className="row2">
        <button type="button" className="btn slate" onClick={onDone}>Annuler</button>
        <button className="btn amberbtn" type="submit" disabled={busy}>Enregistrer</button>
      </div>
    </form>
  );
}

function CoursesAdmin() {
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState("");
  const load = useCallback(() => api("/admin/courses").then(setList).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const open = async (id) => { try { setEditing(id ? await api(`/admin/courses/${id}`) : EMPTY); } catch (e) { setErr(e.message); } };
  const del = async (c) => {
    if (!window.confirm(`Supprimer « ${c.title} » et ses inscriptions ?`)) return;
    try { await api(`/admin/courses/${c.id}`, { method: "DELETE" }); load(); } catch (e) { setErr(e.message); }
  };
  if (editing) return <CourseForm initial={editing} onDone={() => { setEditing(null); load(); }} />;
  return (
    <>
      <div className="row2"><h3 className="h3">Cours ({list.length})</h3><button className="btn amberbtn" onClick={() => open(null)}>+ Nouveau cours</button></div>
      {err && <p className="err">{err}</p>}
      <div className="tablewrap card">
        <table>
          <thead><tr><th>Titre</th><th>Catégorie</th><th>Niveau</th><th>Étudiants</th><th>État</th><th /></tr></thead>
          <tbody>{list.map((c) => (
            <tr key={c.id}>
              <td>{c.title}</td><td>{c.category}</td><td>{c.level}</td><td>{c.students}</td>
              <td>{c.published ? "Publié" : "Brouillon"}</td>
              <td className="acts"><button className="btn slate sm" onClick={() => open(c.id)}>Modifier</button><button className="btn danger sm" onClick={() => del(c)}>Supprimer</button></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}

function UsersAdmin() {
  const { user: me } = useAuth();
  const [list, setList] = useState([]);
  const [err, setErr] = useState("");
  const load = useCallback(() => api("/admin/users").then(setList).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const role = async (u, r) => { try { await api(`/admin/users/${u.id}/role`, { method: "PATCH", body: { role: r } }); load(); } catch (e) { setErr(e.message); } };
  const del = async (u) => {
    if (!window.confirm(`Supprimer le compte de ${u.name} ?`)) return;
    try { await api(`/admin/users/${u.id}`, { method: "DELETE" }); load(); } catch (e) { setErr(e.message); }
  };
  return (
    <>
      <h3 className="h3">Utilisateurs ({list.length})</h3>
      {err && <p className="err">{err}</p>}
      <div className="tablewrap card">
        <table>
          <thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th><th>Inscriptions</th><th>Créé le</th><th /></tr></thead>
          <tbody>{list.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td><td>{u.email}</td>
              <td><select value={u.role} disabled={u.id === me.id} onChange={(e) => role(u, e.target.value)}><option value="student">Étudiant</option><option value="admin">Admin</option></select></td>
              <td>{u.enrollments}</td><td>{new Date(u.created_at).toLocaleDateString("fr-FR")}</td>
              <td className="acts">{u.id !== me.id && <button className="btn danger sm" onClick={() => del(u)}>Supprimer</button>}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}

export default function Admin() {
  const { user, ready } = useAuth();
  const [tab, setTab] = useState("dashboard");
  if (!ready) return <main className="wrap narrow"><p className="muted">Chargement…</p></main>;
  if (user?.role !== "admin") return <Navigate to="/" replace />;
  const tabs = [["dashboard", "Tableau de bord"], ["courses", "Cours"], ["users", "Utilisateurs"]];
  return (
    <main className="wrap adminpage">
      <h1 className="grad">Administration</h1>
      <div className="tabs" role="tablist">
        {tabs.map(([id, l]) => <button key={id} role="tab" aria-selected={tab === id} className={`btn ${tab === id ? "amberbtn" : "outline"}`} onClick={() => setTab(id)}>{l}</button>)}
      </div>
      {tab === "dashboard" && <Dashboard />}
      {tab === "courses" && <CoursesAdmin />}
      {tab === "users" && <UsersAdmin />}
    </main>
  );
}
