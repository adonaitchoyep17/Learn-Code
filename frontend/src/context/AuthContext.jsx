import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { fetchMe, login as apiLogin, logout as apiLogout, register as apiRegister } from "../api/auth.js";
import { getToken } from "../api/client.js";
import { AUTH_EVENT } from "../api/config.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function onUnauthorized() {
      setUser(null);
    }
    if (typeof window === "undefined") return undefined;
    window.addEventListener(AUTH_EVENT, onUnauthorized);
    return () => window.removeEventListener(AUTH_EVENT, onUnauthorized);
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!getToken()) {
        if (active) setReady(true);
        return;
      }
      try {
        const data = await fetchMe();
        if (active) setUser(data.user);
      } catch {
        apiLogout();
        if (active) setUser(null);
      } finally {
        if (active) setReady(true);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      ready,
      async login(credentials) {
        const data = await apiLogin(credentials);
        setUser(data.user);
        return data.user;
      },
      async register(payload) {
        const data = await apiRegister(payload);
        setUser(data.user);
        return data.user;
      },
      logout() {
        apiLogout();
        setUser(null);
      },
    }),
    [user, ready],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans AuthProvider");
  return context;
}
