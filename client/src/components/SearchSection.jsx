import React, { useState } from "react";
import { vesperApi } from "../api/vesperApi";
import { useVesper } from "../context/VesperContext";
import { ArrowButton, ContourLayer, OttLogo } from "./SharedDefs";

const GENRE_OPTIONS = ["Drama", "Thriller", "Sci-Fi", "Comedy", "Action", "Crime", "Romance"];

export function SearchSection() {
  const {
    lists,
    activeList,
    setActiveListId,
    setDrawer,
    isInActiveList,
    toggleWatchlistItem,
    mergeCatalogItems,
  } = useVesper();

  const [query, setQuery] = useState("");
  const [searchType, setSearchType] = useState("All");
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [showCustom, setShowCustom] = useState(false);

  const [custTitle, setCustTitle] = useState("");
  const [custType, setCustType] = useState("Movie");
  const [custGenre, setCustGenre] = useState("Thriller");
  const [custOtt, setCustOtt] = useState("Netflix");

  async function runSearch(qText, typeOverride = searchType) {
    const clean = String(qText || "").trim();
    if (!clean) {
      setResults([]);
      setStatus("");
      return;
    }
    setLoading(true);
    setStatus(`Searching "${clean}" across movies, K-dramas, TV series, cast & directors...`);
    try {
      const data = await vesperApi.searchCatalog(clean, typeOverride);
      const items = data.items || [];
      setResults(items);
      mergeCatalogItems(items);
      if (items.length) {
        setStatus(`Found ${items.length} results for "${clean}". Save directly to "${activeList.name}".`);
      } else {
        setStatus(`No results returned for "${clean}". Use "+ Custom title" to add it to "${activeList.name}".`);
      }
    } catch {
      setStatus(`Search temporarily unavailable. Use "+ Custom title" to add "${clean}" manually.`);
    } finally {
      setLoading(false);
    }
  }

  async function handleCustomSubmit(e) {
    e.preventDefault();
    const title = custTitle.trim();
    if (!title) return;
    const otts = (custOtt.trim() || "Netflix")
      .split(",")
      .map(s => [s.trim(), "Stream"])
      .filter(([n]) => n);
    const customItem = {
      id: `custom-${Date.now()}`,
      title,
      type: custType,
      year: new Date().getFullYear(),
      runtime: custType === "Movie" ? "Feature" : "Series",
      genres: [custGenre],
      score: "User",
      poster: "",
      why: `Saved to ${activeList.name}.`,
      otts,
    };
    mergeCatalogItems([customItem]);
    await toggleWatchlistItem(customItem);
    setCustTitle("");
    setShowCustom(false);
    setStatus(`Added "${title}" to "${activeList.name}".`);
  }

  return (
    <section className="search-sec bg-coral" id="searchSec" aria-labelledby="searchHeading">
      <ContourLayer />
      <div className="container">
        <h2 className="display-md" id="searchHeading" style={{ position: "relative", zIndex: 2 }}>
          SEARCH ANY MOVIE, K-DRAMA OR TV SERIES
        </h2>
        <p className="serif-sub sec-sub" style={{ position: "relative", zIndex: 2 }}>
          Search by title, actor, director, or story context — every match can be saved straight into your named watchlists.
        </p>

        <form
          className="search-controls"
          id="liveSearchForm"
          onSubmit={e => {
            e.preventDefault();
            runSearch(query);
          }}
        >
          <input
            className="search-input"
            id="liveSearchInput"
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Try Kalki, Breaking Bad, Christopher Nolan, Gong Yoo, time travel..."
            aria-label="Search movies, K-dramas, TV series, actors, directors, or keywords"
          />
          <ArrowButton id="liveSearchBtn" type="submit" variant="black" label={loading ? "Searching" : "Search"} />
          <ArrowButton
            id="toggleCustomAddBtn"
            variant="cream"
            label="+ Custom title"
            onClick={() => setShowCustom(s => !s)}
          />
        </form>

        <div className="search-bar-meta">
          <div className="search-type-pills" role="group" aria-label="Search media type">
            {[
              { id: "All", label: "All" },
              { id: "Movie", label: "Movies" },
              { id: "K-Drama", label: "K-Drama" },
              { id: "TV Series", label: "TV Series" },
            ].map(t => (
              <button
                key={t.id}
                className="s-pill"
                type="button"
                aria-pressed={searchType === t.id}
                onClick={() => {
                  setSearchType(t.id);
                  if (query.trim()) runSearch(query, t.id);
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="search-target-wl">
            <label htmlFor="activeWlSelect">Saving into:</label>
            <select
              id="activeWlSelect"
              value={activeList.id}
              onChange={e => setActiveListId(e.target.value)}
              aria-label="Active watchlist"
            >
              {lists.map(l => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.items.length})
                </option>
              ))}
            </select>
            <button
              className="s-pill"
              type="button"
              id="quickNewWlBtn"
              onClick={() => setDrawer("wl")}
            >
              + New Watchlist
            </button>
          </div>
        </div>

        <form className={`custom-add-panel ${showCustom ? "is-open" : ""}`} onSubmit={handleCustomSubmit}>
          <div>
            <label htmlFor="custTitle">Title</label>
            <input id="custTitle" type="text" value={custTitle} onChange={e => setCustTitle(e.target.value)} placeholder="e.g. Demon Slayer" required />
          </div>
          <div>
            <label htmlFor="custType">Type</label>
            <select id="custType" value={custType} onChange={e => setCustType(e.target.value)}>
              <option value="Movie">Movie</option>
              <option value="K-Drama">K-Drama</option>
              <option value="TV Series">TV Series</option>
            </select>
          </div>
          <div>
            <label htmlFor="custGenre">Genre</label>
            <select id="custGenre" value={custGenre} onChange={e => setCustGenre(e.target.value)}>
              {GENRE_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="custOtt">OTT (India)</label>
            <input id="custOtt" type="text" value={custOtt} onChange={e => setCustOtt(e.target.value)} placeholder="Netflix, JioHotstar..." />
          </div>
          <button className="v-btn" type="submit" style={{ padding: "10px 16px" }}>
            <span className="btn-label">Add</span>
          </button>
        </form>

        {status && (
          <div id="searchStatus" style={{ position: "relative", zIndex: 2, marginTop: "16px", fontWeight: 700, fontSize: "14px" }}>
            {status}
          </div>
        )}

        <div className="search-results-grid" id="searchResultsGrid">
          {results.map((m, idx) => {
            const saved = isInActiveList(m.id);
            const primaryGenre = m.genres?.[0] || "Drama";
            return (
              <article key={m.id} className="search-card">
                {m.poster ? (
                  <img
                    className="search-thumb"
                    src={m.poster}
                    alt={`${m.title} poster`}
                    referrerPolicy="no-referrer"
                    onError={e => {
                      e.currentTarget.style.display = "none";
                      if (e.currentTarget.nextSibling) e.currentTarget.nextSibling.style.display = "grid";
                    }}
                  />
                ) : null}
                <div className="search-fallback" style={{ display: m.poster ? "none" : "grid" }}>
                  {m.title}
                </div>

                <div className="search-info">
                  <div className="search-meta-line num">{String(m.type || "Movie").toUpperCase()} · {m.year} · ★ {m.score}</div>
                  <h3>{m.title}</h3>
                  <p className="search-cast">{m.why || m.cast}</p>
                  {Array.isArray(m.otts) && m.otts.length > 0 && (
                    <div className="col-otts-inline" style={{ marginTop: "6px" }}>
                      {m.otts.slice(0, 3).map(([n, k], oi) => (
                        <span key={oi} className="col-ott-badge">
                          <OttLogo name={n} size={11} />{n} <span className="ott-tier">{k}</span>
                        </span>
                      ))}
                    </div>
                  )}
                  <select
                    className="search-genre-pick"
                    value={primaryGenre}
                    aria-label={`Genre for ${m.title}`}
                    onChange={e => {
                      const next = [...results];
                      next[idx] = { ...next[idx], genres: [e.target.value] };
                      setResults(next);
                    }}
                  >
                    {GENRE_OPTIONS.map(g => (
                      <option key={g} value={g}>Genre: {g}</option>
                    ))}
                  </select>
                  <div>
                    <button
                      className={`search-add-btn ${saved ? "is-added" : ""}`}
                      type="button"
                      data-sadd={idx}
                      onClick={() => toggleWatchlistItem(results[idx])}
                    >
                      {saved ? `✓ In ${activeList.name}` : `+ Add to ${activeList.name}`}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
