import React, { useState } from "react";
import { useVesper } from "../context/VesperContext";
import { ArrowButton } from "./SharedDefs";

export function StackedBands() {
  const { setDrawer, openAuth } = useVesper();
  const [expanded, setExpanded] = useState(null);

  const BANDS = [
    { key: "wl", cls: "b-wl", short: "WATCHLISTS", full: "MANAGE YOUR NAMED WATCHLISTS", btn: "Open watchlists", action: () => setDrawer("wl") },
    { key: "contact", cls: "b-contact", short: "CONTACT US", full: "GET IN TOUCH WITH US", btn: "Send a message", action: () => setDrawer("contact") },
    { key: "join", cls: "b-join", short: "JOIN VESPER", full: "START YOUR WATCHLIST FREE", btn: "Create account", action: () => openAuth("signup") },
  ];

  return (
    <section className="bands-sec" aria-label="Quick actions">
      {BANDS.map((b, i) => {
        const isExp = expanded === i;
        const isShrunk = expanded !== null && expanded !== i;
        return (
          <div
            key={b.key}
            className={`band ${b.cls} ${isExp ? "is-expanded" : ""} ${isShrunk ? "is-shrunk" : ""}`}
            role="button"
            tabIndex={0}
            aria-expanded={isExp}
            onClick={e => {
              if (e.target.closest("button")) return;
              setExpanded(isExp ? null : i);
            }}
            onKeyDown={e => {
              if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
                e.preventDefault();
                setExpanded(isExp ? null : i);
              }
            }}
          >
            <div className="band-main">
              <span className="display-md band-title">{isExp ? b.full : b.short}</span>
              <div className="band-cta-wrap">
                <ArrowButton
                  label={b.btn}
                  variant={b.cls === "b-join" ? "black" : ""}
                  onClick={e => {
                    e.stopPropagation();
                    b.action();
                  }}
                />
              </div>
            </div>
            <div className="band-arrows" aria-hidden="true">
              <svg className="b-arr-1"><use href="#vesper-arrow" /></svg>
              <svg className="b-arr-2"><use href="#vesper-arrow" /></svg>
            </div>
          </div>
        );
      })}
    </section>
  );
}
