import React, { useEffect, useState } from "react";
import { useVesper } from "../context/VesperContext";

export function FixedChrome({ onNavigate }) {
  const { user, activeList, setDrawer, openAuth, logout, menuOpen, setMenuOpen } = useVesper();
  const [progress, setProgress] = useState(0);
  const [timeStr, setTimeStr] = useState("--:--");

  useEffect(() => {
    const updateClock = () => {
      setTimeStr(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);

    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      setProgress(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      clearInterval(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      <aside className="rail" id="rail" aria-label="Navigation rail">
        <div
          className="rail-progress"
          id="railProgress"
          style={{ transform: `scaleY(${progress})` }}
        />
        <a
          className="rail-logo"
          href="#home"
          onClick={e => {
            e.preventDefault();
            onNavigate("home");
          }}
        >
          VESPER
        </a>
        <button
          className="rail-toggle"
          id="menuToggleBtn"
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          aria-controls="menuOverlay"
          onClick={() => {
            setDrawer(null);
            setMenuOpen(!menuOpen);
          }}
        >
          <span className="morph-bars" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
        <span className="rail-scroll">Scroll for more</span>
      </aside>

      <header className="top-bar">
        <nav className="top-nav-links" aria-label="Section links">
          <a href="#tonight" onClick={e => { e.preventDefault(); onNavigate("tonight"); }}>Top 2026</a>
          <a href="#search" onClick={e => { e.preventDefault(); onNavigate("search"); }}>Search</a>
          <a href="#for-you" onClick={e => { e.preventDefault(); onNavigate("for-you"); }}>For You</a>
          <a href="#collection" onClick={e => { e.preventDefault(); onNavigate("collection"); }}>Browse</a>
          <a href="#about" onClick={e => { e.preventDefault(); onNavigate("about"); }}>About</a>
        </nav>

        <div className="top-actions" id="topActions">
          <button
            className="top-pill"
            type="button"
            id="watchlistTrigger"
            aria-label="Open watchlists"
            onClick={() => setDrawer("wl")}
          >
            <span className="wl-txt" id="wlTopName">{activeList.name}</span>
            <span className="wl-badge num" id="wlCount">{activeList.items.length}</span>
          </button>

          {user ? (
            <>
              <span className="user-chip">
                <span className="user-initial">{(user.name || "V").charAt(0).toUpperCase()}</span>
                <span>{user.name}</span>
              </span>
              <button className="top-pill" type="button" id="topLogoutBtn" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <button className="top-pill" type="button" id="topLoginBtn" onClick={() => openAuth("login")}>
                Log in
              </button>
              <button className="top-pill amber" type="button" id="topSignupBtn" onClick={() => openAuth("signup")}>
                Sign up
              </button>
            </>
          )}
        </div>
      </header>

      <div className="right-edge" aria-hidden="true">
        <span className="num">{timeStr}</span>
        <span>Your evening, curated.</span>
      </div>
    </>
  );
}
