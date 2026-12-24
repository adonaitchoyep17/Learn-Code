import { HashRouter, Link, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth.jsx";
import { AuthPage, Course, Home } from "./pages.jsx";
import Admin from "./admin.jsx";

function Header() {
  const { user, logOut } = useAuth();
  return (
    <header className="topbar">
      <div className="wrap bar">
        <Link to="/" className="brand"><span className="logo">LEARN &amp;<br />CODE</span>Apprendre et coder</Link>
        <nav className="right">
          {user ? (
            <>
              {user.role === "admin" && <Link className="btn outline" to="/admin">Administration</Link>}
              <span className="who">Bonjour, {user.name.split(" ")[0]}</span>
              <button className="btn outline" onClick={logOut}>Déconnexion</button>
            </>
          ) : (
            <>
              <Link className="btn amberbtn" to="/inscription">Inscription</Link>
              <Link className="btn outline" to="/connexion">Connexion</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/inscription" element={<AuthPage mode="signup" />} />
          <Route path="/connexion" element={<AuthPage mode="login" />} />
          <Route path="*" element={
            <>
              <Header />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/cours/:slug" element={<Course />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="*" element={<Home />} />
              </Routes>
            </>
          } />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}
