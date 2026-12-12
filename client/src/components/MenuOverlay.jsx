import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useVesper } from "../context/VesperContext";
import { ContourLayer } from "./SharedDefs";

const MENU_ITEMS = [
  { dest: "home", label: "HOME", poster: "/posters/dhurandhar-revenge.jpg", cap: "Dhurandhar: The Revenge (2026) — JioHotstar" },
  { dest: "tonight", label: "TOP 2026", poster: "/posters/the-odyssey.jpg", cap: "The Odyssey (2026) — Prime Video & Apple TV+" },
  { dest: "search", label: "SEARCH", poster: "/posters/squid-game.jpg", cap: "Squid Game (K-Drama) — Netflix" },
  { dest: "for-you", label: "FOR YOU", poster: "/posters/severance.jpg", cap: "Severance (TV) — Apple TV+" },
  { dest: "collection", label: "BROWSE ALL", poster: "/posters/parasite.png", cap: "Parasite — Netflix & SonyLIV" },
  { dest: "about", label: "ABOUT", poster: "/posters/interstellar.jpg", cap: "Interstellar — Netflix & JioHotstar" },
  { dest: "contact", label: "CONTACT", poster: "/posters/laapataa-ladies.jpg", cap: "Laapataa Ladies — Netflix" },
];

export function MenuOverlay({ onNavigate }) {
  const { menuOpen, setMenuOpen } = useVesper();
  const [preview, setPreview] = useState(MENU_ITEMS[0]);
  const overlayRef = useRef(null);
  const posterRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced && overlayRef.current) {
      gsap.fromTo(
        overlayRef.current,
        { clipPath: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)" },
        { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 0.65, ease: "power4.inOut" }
      );
      const lines = overlayRef.current.querySelectorAll(".line-inner");
      gsap.fromTo(lines, { yPercent: 105 }, { yPercent: 0, duration: 0.55, stagger: 0.06, delay: 0.16, ease: "power3.out" });
    }
    const firstBtn = overlayRef.current?.querySelector(".menu-link");
    setTimeout(() => firstBtn?.focus(), 60);
  }, [menuOpen]);

  function swapPreview(item) {
    if (preview.poster === item.poster) return;
    setPreview(item);
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced && posterRef.current) {
      gsap.fromTo(
        posterRef.current,
        { clipPath: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)" },
        { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 0.45, ease: "power3.out" }
      );
    }
  }

  return (
    <div
      ref={overlayRef}
      className={`menu-overlay ${menuOpen ? "is-open" : ""}`}
      id="menuOverlay"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
    >
      <div className="menu-left bg-coral">
        <ContourLayer />
        <nav className="menu-nav" id="menuNav">
          {MENU_ITEMS.map(item => (
            <button
              key={item.dest}
              className="menu-link"
              type="button"
              onMouseEnter={() => swapPreview(item)}
              onFocus={() => swapPreview(item)}
              onClick={() => {
                setMenuOpen(false);
                onNavigate(item.dest);
              }}
            >
              <svg className="menu-arrow" aria-hidden="true"><use href="#vesper-arrow" /></svg>
              <span className="line-mask"><span className="line-inner">{item.label}</span></span>
            </button>
          ))}
        </nav>
        <div className="menu-foot">
          <span>TMDB + JustWatch (India)</span>
          <span>Press Esc to close</span>
        </div>
      </div>

      <div className="menu-right">
        <div>
          <div className="menu-poster-frame">
            <img
              ref={posterRef}
              className="menu-poster-img"
              src={preview.poster}
              alt={`${preview.label} preview`}
            />
          </div>
          <p className="menu-poster-cap">{preview.cap}</p>
        </div>
      </div>
    </div>
  );
}
