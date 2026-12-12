import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { vesperApi, getStoredToken, setStoredToken } from "../api/vesperApi";

const GUEST_STORAGE_KEY = "vesper_guest_watchlists_v1";

function loadGuestLists() {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.lists) && parsed.lists.length) return parsed;
    }
  } catch {}
  return { activeListId: "guest-default", lists: [{ id: "guest-default", name: "My Watchlist", items: [] }] };
}

function saveGuestLists(state) {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

const VesperContext = createContext(null);

export function VesperProvider({ children }) {
  const [user, setUser] = useState(null);
  const [lists, setLists] = useState(() => loadGuestLists().lists);
  const [activeListId, setActiveListId] = useState(() => loadGuestLists().activeListId);
  const [tonight, setTonight] = useState([]);
  const [catalogUniverse, setCatalogUniverse] = useState([]);
  const [drawer, setDrawer] = useState(null); // "wl" | "contact" | "auth" | null
  const [authMode, setAuthMode] = useState("login");
  const [menuOpen, setMenuOpen] = useState(false);
  const [view, setView] = useState("home"); // "home" | "about"

  // Hydrate Tonight + initial broad Browse catalog + existing JWT session
  useEffect(() => {
    vesperApi.getTonight().then(d => setTonight(d.items || [])).catch(() => {});
    vesperApi.browseCatalog({ type: "All", sort: "top-recent" }).then(d => setCatalogUniverse(d.items || [])).catch(() => {});

    const tok = getStoredToken();
    if (tok) {
      Promise.all([vesperApi.getMe(), vesperApi.getWatchlists()])
        .then(([meRes, wlRes]) => {
          setUser(meRes.user);
          if (wlRes.lists && wlRes.lists.length) {
            setLists(wlRes.lists);
            setActiveListId(wlRes.lists[0].id);
          }
        })
        .catch(() => {
          setStoredToken("");
        });
    }
  }, []);

  // Persist guest lists when logged out
  useEffect(() => {
    if (!user) {
      saveGuestLists({ activeListId, lists });
    }
  }, [user, lists, activeListId]);

  const activeList = useMemo(
    () => lists.find(l => l.id === activeListId) || lists[0] || { id: "default", name: "My Watchlist", items: [] },
    [lists, activeListId]
  );

  function mergeCatalogItems(newItems) {
    if (!Array.isArray(newItems) || !newItems.length) return;
    setCatalogUniverse(prev => {
      const map = new Map(prev.map(i => [i.id, i]));
      newItems.forEach(i => map.set(i.id, i));
      return [...map.values()];
    });
  }

  async function handleAuthSuccess(token, userObj) {
    setStoredToken(token);
    setUser(userObj);
    const wlRes = await vesperApi.getWatchlists();
    if (wlRes.lists && wlRes.lists.length) {
      setLists(wlRes.lists);
      setActiveListId(wlRes.lists[0].id);
    }
  }

  function logout() {
    setStoredToken("");
    setUser(null);
    const guest = loadGuestLists();
    setLists(guest.lists);
    setActiveListId(guest.activeListId);
  }

  async function createNamedWatchlist(rawName) {
    const clean = String(rawName || "").trim();
    if (!clean) return;
    if (user) {
      const res = await vesperApi.createWatchlist(clean);
      setLists(prev => [...prev, res.list]);
      setActiveListId(res.list.id);
    } else {
      const newId = `guest-${Date.now()}`;
      setLists(prev => [...prev, { id: newId, name: clean, items: [] }]);
      setActiveListId(newId);
    }
  }

  async function renameNamedWatchlist(listId, newName) {
    const clean = String(newName || "").trim();
    if (!clean) return;
    if (user) {
      const res = await vesperApi.renameWatchlist(listId, clean);
      setLists(prev => prev.map(l => (l.id === listId ? res.list : l)));
    } else {
      setLists(prev => prev.map(l => (l.id === listId ? { ...l, name: clean } : l)));
    }
  }

  async function deleteNamedWatchlist(listId) {
    if (lists.length <= 1) return;
    if (user) {
      await vesperApi.deleteWatchlist(listId);
    }
    setLists(prev => {
      const remaining = prev.filter(l => l.id !== listId);
      if (activeListId === listId && remaining[0]) {
        setActiveListId(remaining[0].id);
      }
      return remaining;
    });
  }

  function isInActiveList(id) {
    return activeList.items.some(x => x.id === id);
  }

  async function toggleWatchlistItem(item) {
    const exists = isInActiveList(item.id);
    const targetId = activeList.id;

    if (user) {
      if (exists) {
        const res = await vesperApi.removeWatchlistItem(targetId, item.id);
        setLists(prev => prev.map(l => (l.id === targetId ? res.list : l)));
      } else {
        const res = await vesperApi.addWatchlistItem(targetId, item);
        setLists(prev => prev.map(l => (l.id === targetId ? res.list : l)));
      }
    } else {
      setLists(prev =>
        prev.map(l => {
          if (l.id !== targetId) return l;
          return exists
            ? { ...l, items: l.items.filter(x => x.id !== item.id) }
            : { ...l, items: [...l.items, { ...item, watched: false }] };
        })
      );
    }
  }

  async function toggleWatched(itemId) {
    const targetId = activeList.id;
    const targetItem = activeList.items.find(x => x.id === itemId);
    if (!targetItem) return;
    const nextWatched = !targetItem.watched;

    if (user) {
      const res = await vesperApi.updateWatchlistItem(targetId, itemId, { watched: nextWatched });
      setLists(prev => prev.map(l => (l.id === targetId ? res.list : l)));
    } else {
      setLists(prev =>
        prev.map(l =>
          l.id === targetId
            ? { ...l, items: l.items.map(x => (x.id === itemId ? { ...x, watched: nextWatched } : x)) }
            : l
        )
      );
    }
  }

  function openAuth(mode = "login") {
    setAuthMode(mode);
    setDrawer("auth");
  }

  const value = {
    user,
    lists,
    activeList,
    activeListId,
    setActiveListId,
    tonight,
    catalogUniverse,
    mergeCatalogItems,
    drawer,
    setDrawer,
    authMode,
    setAuthMode,
    openAuth,
    menuOpen,
    setMenuOpen,
    view,
    setView,
    handleAuthSuccess,
    logout,
    createNamedWatchlist,
    renameNamedWatchlist,
    deleteNamedWatchlist,
    isInActiveList,
    toggleWatchlistItem,
    toggleWatched,
  };

  return <VesperContext.Provider value={value}>{children}</VesperContext.Provider>;
}

export function useVesper() {
  const ctx = useContext(VesperContext);
  if (!ctx) throw new Error("useVesper must be used inside VesperProvider");
  return ctx;
}
