import React, { useEffect, useState } from "react";
import { vesperApi } from "../api/vesperApi";
import { useVesper } from "../context/VesperContext";
import { MovieCard } from "./MovieCard";
import { ArrowButton, ContourLayer, OttLogo } from "./SharedDefs";

const TYPES = [
  { id: "All", label: "All Titles" },
  { id: "Movie", label: "Movies" },
  { id: "K-Drama", label: "K-Drama" },
  { id: "TV Series", label: "TV Series" },
];
const GENRES = ["All", "Thriller", "Drama", "Sci-Fi", "Comedy", "Action", "Crime", "Romance"];
const OTTS = ["All", "Netflix", "JioHotstar", "Prime Video", "SonyLIV", "ZEE5", "Apple TV+"];
const SORTS = [
  { id: "top-recent", label: "Top Rated 2026" },
  { id: "rating", label: "Highest Rated" },
  { id: "newest", label: "Newest" },
];

export function BrowseSection() {
  const { mergeCatalogItems } = useVesper();
  const [type, setType] = useState("All");
  const [genre, setGenre] = useState("All");
  const [ott, setOtt] = useState("All");
  const [sort, setSort] = useState("top-recent");
  const [keywordInput, setKeywordInput] = useState("");
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    vesperApi
      .browseCatalog({ type, genre, ott, sort, q: appliedKeyword })
      .then(res => {
        if (!active) return;
        const list = res.items || [];
        setItems(list);
        mergeCatalogItems(list);
      })
      .catch(() => {
        if (active) setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [type, genre, ott, sort, appliedKeyword]);

  function resetAll() {
    setType("All");
    setGenre("All");
    setOtt("All");
    setSort("top-recent");
    setKeywordInput("");
    setAppliedKeyword("");
  }

  return (
    <section className="collection-sec bg-black" id="collectionSec">
      <ContourLayer />
      <div className="container">
        <div className="sec-head-row">
          <div>
            <h2 className="display-md">
              <span className="line-mask"><span className="line-inner">BROWSE MOVIES, K-DRAMAS &amp; TV</span></span>
            </h2>
            <p className="serif-sub sec-sub">
              Filter by category, genre, Indian OTT, or enter any actor, director, or story keyword to display matching titles.
            </p>
          </div>
          <div className="filter-group">
            <span className="filter-tag">Sort</span>
            {SORTS.map(s => (
              <button
                key={s.id}
                className="f-chip"
                type="button"
                data-sort={s.id}
                aria-pressed={sort === s.id}
                onClick={() => setSort(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="type-tabs" role="group" aria-label="Filter by category">
          {TYPES.map(t => (
            <button
              key={t.id}
              className="type-tab"
              type="button"
              data-type={t.id}
              aria-pressed={type === t.id}
              onClick={() => setType(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form
          className="browse-keyword-row"
          onSubmit={e => {
            e.preventDefault();
            setAppliedKeyword(keywordInput.trim());
          }}
        >
          <input
            className="browse-keyword-input"
            id="browseKeywordInput"
            type="search"
            value={keywordInput}
            onChange={e => {
              setKeywordInput(e.target.value);
              if (!e.target.value.trim()) setAppliedKeyword("");
            }}
            placeholder="Filter by actor, director, or context (e.g. Vijay Sethupathi, Christopher Nolan, Gong Yoo, heist)..."
            aria-label="Filter by actor, director, or context"
          />
          <ArrowButton type="submit" label={loading ? "Filtering" : "Filter"} />
          {appliedKeyword && (
            <button
              className="f-chip"
              type="button"
              onClick={() => {
                setKeywordInput("");
                setAppliedKeyword("");
              }}
            >
              Clear keyword
            </button>
          )}
        </form>

        <div className="filter-bar">
          <div className="filter-group" role="group" aria-label="Filter by genre">
            <span className="filter-tag">Genre</span>
            {GENRES.map(g => (
              <button
                key={g}
                className="f-chip"
                type="button"
                data-genre={g}
                aria-pressed={genre === g}
                onClick={() => setGenre(g)}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="filter-group" role="group" aria-label="Filter by OTT">
            <span className="filter-tag">OTT (India)</span>
            {OTTS.map(o => (
              <button
                key={o}
                className="f-chip"
                type="button"
                data-ott={o}
                aria-pressed={ott === o}
                onClick={() => setOtt(o)}
              >
                {o !== "All" && <OttLogo name={o} size={13} />}
                {o === "All" ? "All OTTs" : o}
              </button>
            ))}
          </div>
        </div>

        <div className="col-grid" id="colGrid">
          {loading ? (
            <div className="col-empty">
              <p>Loading matching movies, K-dramas, and series...</p>
            </div>
          ) : !items.length ? (
            <div className="col-empty">
              <h3 className="display-sm">NO TITLES MATCH THIS COMBINATION</h3>
              <p>Try clearing one of the filters or resetting to view all available titles.</p>
              <ArrowButton label="Reset filters" onClick={resetAll} />
            </div>
          ) : (
            items.map(m => <MovieCard key={m.id} film={m} />)
          )}
        </div>
      </div>
    </section>
  );
}
