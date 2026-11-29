const API = (import.meta.env.VITE_API || "/api").replace(/\/$/, "");

export const getToken = () => { try { return localStorage.getItem("dst_token"); } catch { return null; } };
export const setToken = (t) => { try { t ? localStorage.setItem("dst_token", t) : localStorage.removeItem("dst_token"); } catch { } };

export async function api(path, { method = "GET", body } = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(API + path, {
      method,
      headers: { ...(body !== undefined && { "Content-Type": "application/json" }), ...(token && { Authorization: "Bearer " + token }) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Check that the backend is running.");
  }
  let data = null;
  try { data = await res.json(); } catch { }
  if (!res.ok) {
    if (res.status === 401 && token && !path.startsWith("/auth/login")) window.dispatchEvent(new Event("dst-auth-expired"));
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function payBooking(bookingId, gateway) {
  const p = await api("/payments/initiate", { method: "POST", body: { bookingId, gateway } });
  if (p.method === "GET") { window.location.href = p.url; return; }
  const form = Object.assign(document.createElement("form"), { method: "POST", action: p.url });
  Object.entries(p.fields).forEach(([k, v]) => form.append(Object.assign(document.createElement("input"), { type: "hidden", name: k, value: v })));
  document.body.append(form);
  form.submit();
}

export async function uploadFile(file, purpose = "document") {
  const token = getToken(), fd = new FormData();
  fd.append("file", file); fd.append("purpose", purpose);
  let res;
  try { res = await fetch(API + "/uploads", { method: "POST", headers: token ? { Authorization: "Bearer " + token } : {}, body: fd }); }
  catch { throw new Error("Cannot reach the server. Check that the backend is running."); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);
  return data;
}
export async function openPrivateFile(url) {
  const res = await fetch(API + url.replace(/^\/api/, ""), { headers: { Authorization: "Bearer " + getToken() } });
  if (!res.ok) throw new Error("Could not open the file.");
  window.open(URL.createObjectURL(await res.blob()), "_blank", "noopener");
}

export function ago(ts) {
  if (!ts) return "";
  const d = new Date(String(ts).includes("T") ? ts : String(ts).replace(" ", "T") + "Z");
  if (isNaN(d)) return String(ts);
  const m = Math.round((Date.now() - d.getTime()) / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} hours ago`;
  if (m < 43200) return `${Math.round(m / 1440)} days ago`;
  return d.toISOString().slice(0, 10);
}

export const camel = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k.replace(/_([a-z])/g, (_, c) => c.toUpperCase()), v]));
