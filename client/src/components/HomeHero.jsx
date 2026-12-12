import React from "react";
import { useVesper } from "../context/VesperContext";
import { ArrowButton, ContourLayer, OttLogo } from "./SharedDefs";

export function HomeHero({ onJumpSlide, onNavigate }) {
  const { tonight } = useVesper();

  return (
    <section className="home-hero bg-maroon" id="homeTop">
      <ContourLayer />
      <div className="container hero-inner">
        <div>
          <h1 className="hero-headline display">
            <span className="line-mask"><span className="line-inner">WHAT ARE WE</span></span>
            <span className="line-mask hero-line-2"><span className="line-inner">WATCHING TONIGHT?</span></span>
          </h1>
          <p className="serif-sub hero-sub">
            Search any movie, K-drama, or TV series by title, actor, director, or plot, build named watchlists synced to your account, and check Indian OTT platforms.
          </p>
          <div className="hero-actions">
            <ArrowButton id="pickMovieBtn" label="Top 2026 picks" onClick={() => onNavigate("tonight")} />
            <ArrowButton label="Search & add" variant="cream" onClick={() => onNavigate("search")} />
            <svg className="hero-bounce-arrow" id="heroArrow" aria-hidden="true">
              <use href="#vesper-arrow" />
            </svg>
          </div>
        </div>

        <div>
          <div className="hero-strip-label">Top Rated 2026 Releases</div>
          <div className="hero-strip-box" aria-label="Top rated 2026 movies">
            {tonight.map((m, i) => (
              <button
                key={m.id}
                className="hero-mini-card"
                type="button"
                onClick={() => onJumpSlide(i)}
                aria-label={`Jump to ${m.title}`}
              >
                <img src={m.poster} alt={`${m.title} poster`} />
                <div className="hero-mini-meta">
                  <strong>{m.title}</strong>
                  <span>★ {m.score} · {m.otts?.[0]?.[0] ? <><OttLogo name={m.otts[0][0]} size={11} /> {m.otts[0][0]}</> : "OTT"}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
