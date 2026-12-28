import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  deleteAccount as apiDeleteAccount,
  fetchMe,
  login as apiLogin,
  logout as apiLogout,
  register as apiRegister,
  verifyTwoFactor as apiVerifyTwoFactor,
} from "../api/auth.js";
import { getToken } from "../api/client.js";
import { AUTH_EVENT, LAST_ACTIVITY_KEY, TOKEN_KEY } from "../api/config.js";
import {
  clearAcademyStorage,
  isIdleExpired,
  recordActivityIfActive,
  remainingIdleMs,
  touchActivity,
} from "../api/session.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  async function expireSession() {
    await apiLogout();
    setUser(null);
  }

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
      if (isIdleExpired()) {
        await apiLogout();
        if (active) {
          setUser(null);
          setReady(true);
        }
        return;
      }
      try {
        const data = await fetchMe();
        if (active) setUser(data.user);
      } catch {
        clearAcademyStorage();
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

  useEffect(() => {
    if (!user || typeof window === "undefined") return undefined;
    let timer = 0;

    const schedule = () => {
      window.clearTimeout(timer);
      const wait = remainingIdleMs();
      if (wait <= 0) {
        expireSession();
        return;
      }
      timer = window.setTimeout(() => {
        if (isIdleExpired()) expireSession();
        else schedule();
      }, wait);
    };

    const bump = () => {
      if (!recordActivityIfActive()) {
        expireSession();
        return;
      }
      schedule();
    };

    const onVisible = () => {
      if (document.visibilityState === "visible" && isIdleExpired()) expireSession();
      else schedule();
    };

    const onStorage = (event) => {
      if (event.key === TOKEN_KEY && !event.newValue) {
        setUser(null);
        return;
      }
      if (event.key === LAST_ACTIVITY_KEY || event.key === TOKEN_KEY) {
        if (isIdleExpired()) expireSession();
        else schedule();
      }
    };

    const events = ["pointerdown", "keydown", "mousemove", "scroll", "touchstart"];
    events.forEach((name) => window.addEventListener(name, bump, { passive: true }));
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    window.addEventListener("storage", onStorage);
    if (!readHasActivity()) touchActivity();
    schedule();
    return () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, bump));
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
      window.removeEventListener("storage", onStorage);
    };
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      ready,
      async login(credentials) {
        const data = await apiLogin(credentials);
        if (data?.requiresTwoFactor) return data;
        touchActivity();
        setUser(data.user);
        return data;
      },
      async verifyTwoFactor(payload) {
        const data = await apiVerifyTwoFactor(payload);
        touchActivity();
        setUser(data.user);
        return data.user;
      },
      async register(payload) {
        const data = await apiRegister(payload);
        touchActivity();
        setUser(data.user);
        return data.user;
      },
      async logout() {
        await apiLogout();
        setUser(null);
      },
      async deleteAccount(payload) {
        return apiDeleteAccount(payload);
      },
      clearSession() {
        setUser(null);
      },
    }),
    [user, ready],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function readHasActivity() {
  try {
    return Boolean(localStorage.getItem(LAST_ACTIVITY_KEY));
  } catch {
    return false;
  }
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans AuthProvider");
  return context;
}
