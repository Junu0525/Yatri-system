import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { api, ago, camel, getToken, setToken } from "../api";
import { siteList } from "../data/mock";

const Ctx = createContext(null);

const emptyDb = () => ({
  users: [], bookings: [], services: [], notifications: [], guideApps: [], siteApps: [], reports: [], reviews: [],
  team: [], content: { sites: [], circuits: [], faqs: [] }, audit: [], saved: {}, itineraries: [], tourRequests: [],
  inquiries: [], closedDates: [], siteProfiles: {}, payouts: [], adminPayouts: [], adminRefunds: [], earnings: null,
  settings: { platformFee: 5, guideFee: 1500, maintenance: false, currency: "NPR" },
});

const isStaff = (u) => u && (u.role === "manager" || u.role === "admin");

const LOADERS = {
  sites: async () => {
    const sites = await api("/sites");
    if (sites.length) siteList.splice(0, siteList.length, ...sites.map(({ id, name, location, image }) => ({ id, name, location, image })));
    return { content: { sites: sites.map((s) => ({ id: s.id, title: s.name, sub: s.location })) } };
  },
  services: async (u) => ({ services: await api(isStaff(u) ? "/services?all=1" : "/services") }),
  settings: async () => ({ settings: await api("/settings/public") }),
  circuitsFaqs: async () => { const [circuits, faqs] = await Promise.all([api("/content/circuits"), api("/content/faqs")]); return { content: { circuits, faqs } }; },
  bookings: async () => ({ bookings: await api("/bookings") }),
  notifications: async (u) => ({ notifications: (await api("/notifications")).map((n) => ({ ...n, role: u.role, time: ago(n.time) })) }),
  saved: async (u) => ({ saved: { [u.email]: await api("/saved") } }),
  itineraries: async (u) => ({ itineraries: (await api("/itineraries")).map((i) => ({ ...i, email: u.email })) }),
  tours: async (u) => {
    if (u.role === "admin") {
      const [t, q] = await Promise.all([api("/admin/tour-requests"), api("/admin/inquiries")]);
      return { tourRequests: t.map(camel), inquiries: q.map(camel) };
    }
    const [t, q] = await Promise.all([api("/my/tour-requests"), api("/my/inquiries")]);
    return { tourRequests: t.map(camel), inquiries: q.map(camel) };
  },
  myReviews: async (u) => ({ reviews: (await api("/my/reviews")).map((r) => ({ ...r, email: u.email })) }),
  site: async (u) => {
    const s = await api(`/sites/${u.siteId}`);
    return {
      reviews: s.reviews.map((r) => ({ ...r, siteId: s.id, email: r.author })),
      closedDates: s.closedDates.map((c) => ({ siteId: s.id, date: c.date })),
      siteProfiles: { [s.id]: s.profile },
    };
  },
  team: async () => ({ team: await api("/manager/team") }),
  earnings: async () => ({ earnings: await api("/manager/earnings") }),
  payouts: async () => ({ payouts: await api("/manager/payouts") }),
  users: async () => ({ users: await api("/admin/users") }),
  guideApps: async () => ({ guideApps: await api("/admin/guide-applications") }),
  siteApps: async () => ({ siteApps: await api("/admin/site-applications") }),
  reports: async () => ({ reports: await api("/admin/reports") }),
  audit: async () => ({ audit: await api("/admin/audit") }),
  adminPayouts: async () => ({ adminPayouts: await api("/admin/payouts") }),
  adminRefunds: async () => ({ adminRefunds: await api("/admin/refunds") }),
};

const PUBLIC = ["sites", "settings", "circuitsFaqs", "services"];
const BY_ROLE = {
  pilgrim: ["bookings", "notifications", "saved", "itineraries", "tours", "myReviews"],
  manager: ["bookings", "notifications", "services", "site", "team", "earnings", "payouts"],
  guide: ["bookings", "notifications"],
  admin: ["bookings", "notifications", "services", "users", "guideApps", "siteApps", "reports", "audit", "tours", "adminPayouts", "adminRefunds"],
};

export function AppProvider({ children }) {
  const [db, setDb] = useState(emptyDb);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState([]);
  const userRef = useRef(null);
  userRef.current = user;

  const merge = useCallback((patch) => setDb((d) => {
    const next = { ...d };
    for (const [k, v] of Object.entries(patch)) next[k] = ["content", "saved", "siteProfiles"].includes(k) ? { ...d[k], ...v } : v;
    return next;
  }), []);

  const toast = useCallback((msg) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const refresh = useCallback(async (...keys) => {
    const u = userRef.current;
    const results = await Promise.all(keys.map((k) => LOADERS[k]?.(u).catch(() => null)));
    results.forEach((r) => r && merge(r));
  }, [merge]);

  const loadAll = useCallback(async (u) => {
    const own = u ? (u.role === "manager" && !u.siteId ? ["notifications"] : BY_ROLE[u.role] || []) : [];
    const keys = u ? [...new Set([...PUBLIC, ...own])] : PUBLIC;
    await refresh(...keys);
  }, [refresh]);

  useEffect(() => {
    (async () => {
      let u = null;
      if (getToken()) {
        try { u = (await api("/auth/me")).user; } catch { setToken(null); }
      }
      userRef.current = u;
      setUser(u);
      await loadAll(u);
      setReady(true);
    })();
  }, [loadAll]);

  const resetToGuest = useCallback(() => { setToken(null); userRef.current = null; setUser(null); setDb(emptyDb()); loadAll(null); }, [loadAll]);
  useEffect(() => {
    const h = () => { resetToGuest(); toast("Your session expired. Please log in again."); };
    window.addEventListener("dst-auth-expired", h);
    return () => window.removeEventListener("dst-auth-expired", h);
  }, [resetToGuest, toast]);

  const signIn = async ({ token, user: u }) => {
    setToken(token);
    userRef.current = u;
    setUser(u);
    setDb(emptyDb());
    await loadAll(u);
    return { user: u };
  };

  const login = async (id, password) => {
    try { return await signIn(await api("/auth/login", { method: "POST", body: { id: id.trim(), password } })); }
    catch (e) { return { error: e.message }; }
  };
  const sendOtp = async (email, purpose) => {
    try { return await api("/auth/send-otp", { method: "POST", body: { email: email.trim(), purpose } }); }
    catch (e) { return { error: e.message }; }
  };
  const register = async (data) => {
    try { return await signIn(await api("/auth/register", { method: "POST", body: data })); }
    catch (e) { return { error: e.message }; }
  };
  const resetPassword = async (email, otp, password) => {
    try { await api("/auth/reset-password", { method: "POST", body: { email: email.trim(), otp, password } }); return { ok: true }; }
    catch (e) { return { error: e.message }; }
  };
  const logout = () => resetToGuest();
  const refreshUser = async () => { const { user: u } = await api("/auth/me"); userRef.current = u; setUser(u); return u; };

  const run = useCallback(async (fn, okMsg) => {
    try { const r = await fn(); if (okMsg) toast(okMsg); return r ?? true; }
    catch (e) { toast(e.message || "Something went wrong."); return false; }
  }, [toast]);

  return (
    <Ctx.Provider value={{ db, user, ready, toast, toasts, api, run, refresh, refreshUser, login, sendOtp, register, resetPassword, logout }}>
      {children}
    </Ctx.Provider>
  );
}

export const useApp = () => useContext(Ctx);
export const homeFor = (role) => (role === "admin" ? "/admin" : role === "manager" ? "/manager" : role === "guide" ? "/guide" : "/dashboard");
