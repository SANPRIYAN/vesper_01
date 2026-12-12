import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useVesper } from "../context/VesperContext";
import { OttLogo } from "./SharedDefs";

export function WatchlistDrawer() {
  const {
    user,
    lists,
    activeList,
    setActiveListId,
    drawer,
    setDrawer,
    createNamedWatchlist,
    renameNamedWatchlist,
    deleteNamedWatchlist,
    toggleWatchlistItem,
    toggleWatched,
    openAuth,
  } = useVesper();

  const [newName, setNewName] = useState("");
  const [renaming, setRenaming] = useState(false);
  const [renameVal, setRenameVal] = useState("");
  const panelRef = useRef(null);
  const isOpen = drawer === "wl";

  useEffect(() => {
    if (!isOpen) return;
    setRenaming(false);
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced && panelRef.current) {
      gsap.fromTo(panelRef.current, { xPercent: 100 }, { xPercent: 0, duration: 0.45, ease: "power4.out" });
    }
    setTimeout(() => panelRef.current?.querySelector("input,button")?.focus(), 50);
  }, [isOpen]);

  if (!isOpen) return null;

  async function handleCreate(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    await createNamedWatchlist(newName.trim());
    setNewName("");
  }

  async function handleRenameSubmit(e) {
    e.preventDefault();
    if (!renameVal.trim()) return;
    await renameNamedWatchlist(activeList.id, renameVal.trim());
    setRenaming(false);
  }

  return (
    <aside
      ref={panelRef}
      className="drawer-panel is-open"
      id="wlDrawer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wlHeading"
    >
      <div className="drawer-head">
        <div>
          <h2 className="display-sm" id="wlHeading">YOUR WATCHLISTS</h2>
          <p style={{ fontSize: "12.5px", color: "var(--amber)", marginTop: "4px" }}>
            {user ? `Synced to MongoDB Atlas (${user.email})` : (
              <>
                Guest mode ·{" "}
                <button
                  type="button"
                  style={{ textDecoration: "underline", cursor: "pointer", color: "var(--cream)" }}
                  onClick={() => openAuth("signup")}
                >
                  Sign up / Log in
                </button>{" "}
                to save to cloud
              </>
            )}
          </p>
        </div>
        <button className="drawer-close" type="button" onClick={() => setDrawer(null)}>Close</button>
      </div>

      <div className="wl-manager">
        <div className="wl-list-tabs" role="tablist" aria-label="Named watchlists">
          {lists.map(l => (
            <button
              key={l.id}
              className="wl-list-tab"
              type="button"
              role="tab"
              aria-selected={l.id === activeList.id}
              onClick={() => setActiveListId(l.id)}
            >
              {l.name} ({l.items.length})
            </button>
          ))}
        </div>

        <form className="wl-new-form" id="wlNewForm" onSubmit={handleCreate}>
          <input
            id="wlNewNameInput"
            type="text"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder="Create new watchlist (e.g. K-Drama Binge)"
            maxLength={32}
            required
          />
          <button type="submit">Create</button>
        </form>

        <div className="wl-manage-row">
          {renaming ? (
            <form onSubmit={handleRenameSubmit} style={{ display: "flex", gap: "6px", width: "100%" }}>
              <input
                type="text"
                value={renameVal}
                onChange={e => setRenameVal(e.target.value)}
                style={{ flex: 1, padding: "4px 8px", background: "var(--black)", border: "1px solid var(--cream)" }}
                autoFocus
              />
              <button className="wl-mini-btn active" type="submit">Save</button>
              <button className="wl-mini-btn" type="button" onClick={() => setRenaming(false)}>Cancel</button>
            </form>
          ) : (
            <>
              <span>Active: <strong>{activeList.name}</strong></span>
              <span style={{ display: "flex", gap: "6px" }}>
                <button
                  className="wl-mini-btn"
                  type="button"
                  onClick={() => {
                    setRenameVal(activeList.name);
                    setRenaming(true);
                  }}
                >
                  Rename
                </button>
                {lists.length > 1 && (
                  <button
                    className="wl-mini-btn"
                    type="button"
                    onClick={() => deleteNamedWatchlist(activeList.id)}
                  >
                    Delete list
                  </button>
                )}
              </span>
            </>
          )}
        </div>
      </div>

      <ul className="wl-items">
        {!activeList.items.length ? (
          <li style={{ padding: "14px 0", fontSize: "15px" }}>
            "{activeList.name}" is empty. Search any title or add from Top Recent / Browse below.
          </li>
        ) : (
          activeList.items.map(m => (
            <li key={m.id} className={`wl-row ${m.watched ? "is-watched" : ""}`}>
              {m.poster ? (
                <img src={m.poster} alt={`${m.title} poster`} referrerPolicy="no-referrer" />
              ) : (
                <div className="wl-row-fallback">{m.title.slice(0, 10)}</div>
              )}
              <div>
                <span className="wl-title-wrap">
                  {m.title}
                  <span className="wl-strike" />
                </span>
                <div className="wl-ott-line">
                  <span>{m.type} · {(m.genres || []).join(", ")}</span>
                  {(m.otts || []).map(([n], i) => (
                    <span key={i} className="wl-ott-chip">
                      <OttLogo name={n} size={11} />
                      {n}
                    </span>
                  ))}
                </div>
              </div>
              <div className="wl-row-actions">
                <button
                  className={`wl-mini-btn ${m.watched ? "active" : ""}`}
                  type="button"
                  onClick={() => toggleWatched(m.id)}
                >
                  {m.watched ? "Watched" : "Mark watched"}
                </button>
                <button
                  className="wl-mini-btn"
                  type="button"
                  onClick={() => toggleWatchlistItem(m)}
                >
                  Remove
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </aside>
  );
}
