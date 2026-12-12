import React, { useState } from "react";
import { useVesper } from "../context/VesperContext";
import { OttLogo } from "./SharedDefs";

export function MovieCard({ film, badgeText = "" }) {
  const { activeList, isInActiveList, toggleWatchlistItem } = useVesper();
  const [imgBroken, setImgBroken] = useState(false);
  const added = isInActiveList(film.id);

  const creditsLine = [film.director ? `Dir. ${film.director}` : "", film.cast || ""]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="col-card" data-card-id={film.id}>
      <div className="col-media">
        {film.poster && !imgBroken ? (
          <img
            src={film.poster}
            alt={`${film.title} poster`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgBroken(true)}
          />
        ) : (
          <div className="search-fallback" style={{ width: "100%", height: "100%" }}>
            {film.title}
          </div>
        )}
        {badgeText && <span className="col-match-badge">{badgeText}</span>}
        {film.score && <span className="col-score-badge num">★ {film.score}</span>}
        <span className="col-type-badge">{film.type || "Movie"}</span>
        {Array.isArray(film.otts) && film.otts.length > 0 && (
          <div className="col-hover-otts" aria-hidden="true">
            {film.otts.map(([n, k], i) => (
              <span key={i} className="col-ott-badge">
                <OttLogo name={n} size={12} />{n} <span className="ott-tier">{k}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="col-body">
        <div>
          <div className="col-top-meta num">
            <span>{film.year} · {(film.genres || []).join(" / ")}</span>
            <span>{film.runtime || ""}</span>
          </div>
          <h3 className="display-sm col-title">{film.title}</h3>
          {creditsLine && <p className="col-credits">{creditsLine}</p>}
          <p className="col-why">{film.why || film.desc}</p>
          {Array.isArray(film.otts) && film.otts.length > 0 && (
            <div className="col-otts-inline" aria-label="Where to watch in India">
              {film.otts.map(([n, k], i) => (
                <span key={i} className="col-ott-badge">
                  <OttLogo name={n} size={12} />{n} <span className="ott-tier">{k}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="col-foot">
          <button
            className={`col-add-btn ${added ? "is-added" : ""}`}
            type="button"
            onClick={() => toggleWatchlistItem(film)}
          >
            <span>{added ? "✓" : "+"}</span>
            <span>{added ? `In ${activeList.name}` : activeList.name}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
