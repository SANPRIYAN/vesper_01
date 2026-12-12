const TOKEN_KEY = "vesper_jwt_v1";
export const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

async function apiFetch(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const target = /^https?:\/\//i.test(path) ? path : `${API_BASE}${path}`;
  const res = await fetch(target, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const vesperApi = {
  // Auth
  register: body => apiFetch("/api/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: body => apiFetch("/api/auth/login", { method: "POST", body: JSON.stringify(body) }),
  getMe: () => apiFetch("/api/auth/me"),

  // Watchlists (MongoDB Atlas when signed in)
  getWatchlists: () => apiFetch("/api/watchlists"),
  createWatchlist: name => apiFetch("/api/watchlists", { method: "POST", body: JSON.stringify({ name }) }),
  renameWatchlist: (listId, name) =>
    apiFetch(`/api/watchlists/${listId}`, { method: "PATCH", body: JSON.stringify({ name }) }),
  deleteWatchlist: listId => apiFetch(`/api/watchlists/${listId}`, { method: "DELETE" }),
  addWatchlistItem: (listId, item) =>
    apiFetch(`/api/watchlists/${listId}/items`, { method: "POST", body: JSON.stringify(item) }),
  updateWatchlistItem: (listId, externalId, patch) =>
    apiFetch(`/api/watchlists/${listId}/items/${encodeURIComponent(externalId)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  removeWatchlistItem: (listId, externalId) =>
    apiFetch(`/api/watchlists/${listId}/items/${encodeURIComponent(externalId)}`, { method: "DELETE" }),

  // Catalog & Live Discovery
  getTonight: () => apiFetch("/api/catalog/tonight"),
  browseCatalog: params => {
    const qs = new URLSearchParams();
    Object.entries(params || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, v);
    });
    return apiFetch(`/api/catalog/browse?${qs.toString()}`);
  },
  searchCatalog: (q, type = "All") =>
    apiFetch(`/api/catalog/search?q=${encodeURIComponent(q)}&type=${encodeURIComponent(type)}`),

  // Contact
  sendContact: body => apiFetch("/api/contact", { method: "POST", body: JSON.stringify(body) }),
};
