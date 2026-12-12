import React, { useMemo } from "react";
import { useVesper } from "../context/VesperContext";
import { MovieCard } from "./MovieCard";

export function ForYouSection() {
  const {
    lists,
    activeList,
    setActiveListId,
    catalogUniverse,
    tonight,
    toggleWatchlistItem,
  } = useVesper();

  const fullPool = useMemo(() => {
    const map = new Map();
    [...tonight, ...catalogUniverse].forEach(f => map.set(f.id, f));
    return [...map.values()];
  }, [tonight, catalogUniverse]);

  const { genreEntries, recommendations } = useMemo(() => {
    if (!activeList.items.length) return { genreEntries: [], recommendations: [] };

    const savedIds = new Set(activeList.items.map(x => x.id));
    const weights = new Map();
    activeList.items.forEach(entry => {
      const film = fullPool.find(f => f.id === entry.id) || entry;
      (film.genres || []).forEach(g => weights.set(g, (weights.get(g) || 0) + 1));
    });

    const sortedGenres = [...weights.entries()].sort((a, b) => b[1] - a[1]);
    const recs = fullPool
      .filter(m => !savedIds.has(m.id))
      .map(m => {
        const matched = (m.genres || []).filter(g => weights.has(g));
        const score = matched.reduce((acc, g) => acc + weights.get(g), 0);
        return { film: m, matched, score };
      })
      .filter(x => x.matched.length > 0)
      .sort((a, b) => b.score - a.score || (parseFloat(b.film.score) || 7.5) - (parseFloat(a.film.score) || 7.5))
      .slice(0, 6);

    return { genreEntries: sortedGenres, recommendations: recs };
  }, [activeList, fullPool]);

  const starterPicks = useMemo(() => {
    const ids = ["maharaja", "queen-of-tears", "severance"];
    return ids.map(id => fullPool.find(f => f.id === id)).filter(Boolean);
  }, [fullPool]);

  return (
    <section className="foryou-sec" id="forYouSec" aria-labelledby="forYouHeading">
      <div className="container">
        <div className="sec-head-row">
          <div>
            <h2 className="display-md" id="forYouHeading">RECOMMENDED FROM YOUR WATCHLIST</h2>
            <p className="serif-sub sec-sub">
              Recommendations update live from the genres inside whichever named watchlist you pick below.
            </p>
          </div>
          <div className="wl-switcher" id="forYouWlTabs" aria-label="Choose watchlist for recommendations">
            {lists.map(l => (
              <button
                key={l.id}
                className="wl-tab-pill"
                type="button"
                aria-pressed={l.id === activeList.id}
                onClick={() => setActiveListId(l.id)}
              >
                {l.name} ({l.items.length})
              </button>
            ))}
          </div>
        </div>

        {genreEntries.length > 0 && (
          <div className="genre-match-bar" id="forYouGenres">
            <span className="filter-tag" style={{ color: "var(--cream)" }}>"{activeList.name}" Genres:</span>
            {genreEntries.map(([g, count]) => (
              <span key={g} className="wl-genre-pill">{g} ({count})</span>
            ))}
          </div>
        )}

        <div className="col-grid" id="forYouGrid">
          {!activeList.items.length ? (
            <div className="foryou-empty" style={{ gridColumn: "1/-1" }}>
              <div>
                <h3 className="display-sm">"{activeList.name}" IS EMPTY</h3>
                <p style={{ marginTop: "6px", opacity: 0.9 }}>
                  Save any movie, K-drama, or TV series to "{activeList.name}" and Vesper will match recommendations by its genres.
                </p>
              </div>
              <div className="starter-btns">
                {starterPicks.map(sp => (
                  <button
                    key={sp.id}
                    className="top-pill amber"
                    type="button"
                    data-starter={sp.id}
                    onClick={() => toggleWatchlistItem(sp)}
                  >
                    + {sp.title} ({sp.genres?.[0]})
                  </button>
                ))}
              </div>
            </div>
          ) : recommendations.length === 0 ? (
            <div className="foryou-empty" style={{ gridColumn: "1/-1" }}>
              <p>Try searching or adding another genre above to uncover fresh tailored matches for "{activeList.name}".</p>
            </div>
          ) : (
            recommendations.map(({ film, matched }) => (
              <MovieCard key={film.id} film={film} badgeText={`Matches ${matched.join(", ")}`} />
            ))
          )}
        </div>
      </div>
    </section>
  );
}
