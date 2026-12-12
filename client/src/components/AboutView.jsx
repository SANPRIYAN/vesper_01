import React from "react";
import { ArrowButton, ContourLayer } from "./SharedDefs";
import { StackedBands } from "./StackedBands";

export function AboutView({ onNavigate }) {
  return (
    <main className="view is-active" id="viewAbout">
      <section className="about-hero bg-maroon">
        <ContourLayer />
        <div className="container">
          <h1 className="display">
            <span className="line-mask"><span className="line-inner">ONE LIST.</span></span>
            <span className="line-mask"><span className="line-inner">EVERY NIGHT SORTED.</span></span>
          </h1>
          <p className="serif-sub" style={{ maxWidth: "46ch", marginTop: "20px", position: "relative", zIndex: 2 }}>
            Vesper brings custom named watchlists in MongoDB Atlas, live movie &amp; K-drama search, genre-matched recommendations, and Indian OTT availability into one focused place.
          </p>
        </div>
      </section>

      <section className="about-steps">
        <div className="container">
          <h2 className="display-md">
            <span className="line-mask"><span className="line-inner">HOW IT WORKS</span></span>
          </h2>
          <div className="steps-grid">
            <article className="step-card">
              <div className="step-num">01 / CREATE &amp; SEARCH</div>
              <h3 className="display-sm">Search &amp; Name Lists</h3>
              <p>Create custom named watchlists synced to your MongoDB account and add any movie or series via live search.</p>
            </article>
            <article className="step-card">
              <div className="step-num">02 / DISCOVER</div>
              <h3 className="display-sm">Genre Matches</h3>
              <p>Each named watchlist automatically drives genre-matched recommendations across Movies, K-Drama, and TV Series.</p>
            </article>
            <article className="step-card">
              <div className="step-num">03 / WATCH</div>
              <h3 className="display-sm">Where to Watch</h3>
              <p>Check Indian OTT platforms (Netflix, JioHotstar, Prime Video, SonyLIV, ZEE5, Apple TV+) and mark titles watched.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="about-features bg-coral">
        <ContourLayer />
        <div className="container">
          <h2 className="display-md" style={{ position: "relative", zIndex: 2 }}>BUILT FOR FILM NIGHTS</h2>
          <div className="feat-rows">
            <div className="feat-row">
              <h3 className="display-sm">Named Watchlists</h3>
              <p>Organize separate lists by mood, language, or friend group with instant switching and cloud persistence.</p>
            </div>
            <div className="feat-row">
              <h3 className="display-sm">Live Title Search</h3>
              <p>Search any movie, K-drama, or TV show by title, actor, director, or story context and add it to any list.</p>
            </div>
            <div className="feat-row">
              <h3 className="display-sm">Top Rated 2026</h3>
              <p>Curated spotlight on top-rated 2026 releases so this year&apos;s biggest hits stay front and center.</p>
            </div>
            <div className="feat-row">
              <h3 className="display-sm">MERN Architecture</h3>
              <p>React JSX client, Node.js + Express API, JWT auth, and MongoDB Atlas storing user accounts and watchlists.</p>
            </div>
          </div>
        </div>
      </section>

      <div className="tech-strip-wrap" aria-label="Technology stack">
        <div className="tech-track" id="techTrack">
          {["React", "—", "Node.js", "—", "Express", "—", "MongoDB", "—", "TMDB", "—", "Render", "—", "React", "—", "Node.js", "—", "Express", "—", "MongoDB", "—", "TMDB", "—", "Render", "—"].map(
            (item, i) => (
              <span key={i} className="tech-item">{item}</span>
            )
          )}
        </div>
      </div>

      <div className="about-credit">
        <p className="serif-sub">An individual MERN project by Sanjaypriyan S.</p>
        <ArrowButton label="Back to Top Recent" onClick={() => onNavigate("home")} />
      </div>

      <StackedBands />
    </main>
  );
}
