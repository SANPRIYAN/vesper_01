import { ALL_SEED_TITLES, BROWSE_CATALOG, TONIGHT_PICKS } from "../data/catalog.js";

const cache = new Map();
const CACHE_TTL_MS = 15 * 60 * 1000;

function getCached(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.ts > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return hit.data;
}
function setCached(key, data) {
  cache.set(key, { ts: Date.now(), data });
  return data;
}

async function fetchJsonSafe(url, timeoutMs = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "VesperMERN/1.0" },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function guessGenres(text) {
  const t = String(text || "").toLowerCase();
  const out = [];
  if (t.includes("sci-fi") || t.includes("science fiction") || t.includes("space") || t.includes("future")) out.push("Sci-Fi");
  if (t.includes("thril") || t.includes("myst") || t.includes("suspense")) out.push("Thriller");
  if (t.includes("com")) out.push("Comedy");
  if (t.includes("rom") || t.includes("love")) out.push("Romance");
  if (t.includes("act") || t.includes("war") || t.includes("superhero")) out.push("Action");
  if (t.includes("crim") || t.includes("gang") || t.includes("murder") || t.includes("detective")) out.push("Crime");
  if (!out.length) out.push("Drama");
  return out;
}

function normalizeOttName(raw) {
  const s = String(raw || "").trim();
  if (!s) return "Streaming";
  if (/hotstar|disney\+|jiocinema/i.test(s)) return "JioHotstar";
  if (/prime video|amazon/i.test(s)) return "Prime Video";
  if (/netflix/i.test(s)) return "Netflix";
  if (/apple tv/i.test(s)) return "Apple TV+";
  if (/sonyliv/i.test(s)) return "SonyLIV";
  if (/zee5/i.test(s)) return "ZEE5";
  return s;
}

function normalizeTvMazeShow(show) {
  if (!show || !show.name) return null;
  const isKdrama = show.language === "Korean";
  const net = (show.webChannel && show.webChannel.name) || (show.network && show.network.name) || "Streaming";
  const ottName = normalizeOttName(net);
  const summary = String(show.summary || "").replace(/<[^>]+>/g, "").trim();
  return {
    id: `tvmaze-${show.id}`,
    title: show.name,
    type: isKdrama ? "K-Drama" : "TV Series",
    year: show.premiered ? Number(show.premiered.slice(0, 4)) : 2024,
    runtime: show.averageRuntime ? `${show.averageRuntime} min/ep` : "Series",
    genres: Array.isArray(show.genres) && show.genres.length ? show.genres.slice(0, 3) : ["Drama"],
    score: show.rating && show.rating.average ? String(show.rating.average) : "TV",
    poster: (show.image && (show.image.medium || show.image.original)) || "",
    why: summary ? summary.slice(0, 150) : `${show.language || ""} series on ${ottName}.`,
    cast: "",
    director: "",
    otts: [[ottName, "Stream"]],
  };
}

const EXCLUDED_IMDB_QIDS = new Set([
  "videoGame",
  "video",
  "tvEpisode",
  "podcastSeries",
  "podcastEpisode",
  "musicVideo",
]);

function normalizeImdbItem(item) {
  if (!item || !item.id || !item.id.startsWith("tt") || !item.l) return null;
  if (/^untitled\b/i.test(item.l) || EXCLUDED_IMDB_QIDS.has(item.qid)) return null;
  const isTv = item.qid === "tvSeries" || item.qid === "tvMiniSeries";
  let posterUrl = (item.i && item.i.imageUrl) || "";
  if (posterUrl.includes("._V1_.jpg")) {
    posterUrl = posterUrl.replace("._V1_.jpg", "._V1_UX420_.jpg");
  }
  return {
    id: `imdb-${item.id}`,
    title: item.l,
    type: isTv ? "TV Series" : "Movie",
    year: Number(item.y) || 2024,
    runtime: isTv ? "Series" : "Feature",
    genres: guessGenres(`${item.s || ""} ${item.l}`),
    score: "IMDb",
    poster: posterUrl,
    why: item.s ? `Featuring ${item.s}.` : "Matched across global movie database.",
    cast: item.s || "",
    director: "",
    otts: [["Check Regional OTT", "JustWatch"]],
  };
}

function matchesLocalKeywords(item, q) {
  const hay = [
    item.title,
    item.director,
    item.cast,
    item.keywords,
    item.why,
    item.desc,
    (item.genres || []).join(" "),
    (item.otts || []).map(o => o[0]).join(" "),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every(tok => hay.includes(tok));
}

/**
 * Search across local catalog, IMDb Suggest, TVMaze (shows & cast/actors),
 * and Wikipedia film/series search (catches directors, actors, and plot context).
 */
export async function searchAllSources(rawQuery, filters = {}) {
  const q = String(rawQuery || "").trim();
  const cacheKey = `search:${q.toLowerCase()}:${filters.type || "All"}`;
  const cached = getCached(cacheKey);
  if (cached) return filterItems(cached, filters);

  const localMatches = ALL_SEED_TITLES.filter(m => matchesLocalKeywords(m, q));

  if (!q) {
    return filterItems(localMatches, filters);
  }

  const firstChar = (q.toLowerCase().match(/[a-z0-9]/) || ["a"])[0];
  const imdbUrl = `https://v3.sg.media-imdb.com/suggestion/${firstChar}/${encodeURIComponent(q.toLowerCase())}.json`;
  const tvShowUrl = `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`;
  const tvPersonUrl = `https://api.tvmaze.com/search/people?q=${encodeURIComponent(q)}`;
  const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    `${q} (film OR television series)`
  )}&srlimit=6&format=json`;

  const [imdbData, tvShows, tvPeople, wikiData] = await Promise.all([
    fetchJsonSafe(imdbUrl),
    fetchJsonSafe(tvShowUrl),
    fetchJsonSafe(tvPersonUrl),
    fetchJsonSafe(wikiUrl),
  ]);

  const remoteResults = [];
  const personCreditsResults = [];
  const followUps = [];

  // 1. TVMaze actor/person credits (prioritized when query matches an actor/director name!)
  if (Array.isArray(tvPeople) && tvPeople.length && tvPeople[0].person) {
    const person = tvPeople[0].person;
    followUps.push(
      fetchJsonSafe(`https://api.tvmaze.com/people/${person.id}/castcredits?embed=show`, 4500).then(credits => {
        if (Array.isArray(credits)) {
          credits
            .filter(c => c && c._embedded && c._embedded.show && c._embedded.show.image)
            .slice(0, 6)
            .forEach(c => {
              const norm = normalizeTvMazeShow(c._embedded.show);
              if (norm) {
                norm.cast = person.name;
                norm.why = `Starring ${person.name} · ${norm.why}`;
                personCreditsResults.push(norm);
              }
            });
        }
      })
    );
  }

  // 2. IMDb title hits + top person credit hint (parallelized)
  if (imdbData && Array.isArray(imdbData.d)) {
    let personExpanded = false;
    for (const item of imdbData.d) {
      const normalized = normalizeImdbItem(item);
      if (normalized) {
        remoteResults.push(normalized);
      } else if (!personExpanded && item.id && item.id.startsWith("nm") && item.s) {
        const match = item.s.match(/,\s*([^()]+?)\s*\((\d{4})\)/);
        if (match) {
          personExpanded = true;
          const titleQuery = match[1].trim();
          const fChar = (titleQuery.toLowerCase().match(/[a-z0-9]/) || ["a"])[0];
          followUps.push(
            fetchJsonSafe(
              `https://v3.sg.media-imdb.com/suggestion/${fChar}/${encodeURIComponent(titleQuery.toLowerCase())}.json`,
              4500
            ).then(sub => {
              if (sub && Array.isArray(sub.d)) {
                sub.d.slice(0, 3).forEach(subItem => {
                  const normSub = normalizeImdbItem(subItem);
                  if (normSub) {
                    normSub.why = `Associated with ${item.l} (${item.s}).`;
                    personCreditsResults.push(normSub);
                  }
                });
              }
            })
          );
        }
      }
    }
  }

  // 3. TVMaze shows directly matching title
  if (Array.isArray(tvShows)) {
    tvShows.slice(0, 6).forEach(({ show }) => {
      const norm = normalizeTvMazeShow(show);
      if (norm) remoteResults.push(norm);
    });
  }

  // 4. Wikipedia full-text matches (catches director names, actor filmographies, and plot context!) in parallel
  const wikiHits = wikiData && wikiData.query && Array.isArray(wikiData.query.search)
    ? wikiData.query.search
    : [];
  const wikiTitles = wikiHits
    .map(h => h.title)
    .filter(t => /film|series|drama/i.test(t) || !/\bsoundtrack\b|\bdiscography\b|\blist of\b/i.test(t))
    .slice(0, 3);

  wikiTitles.forEach(title => {
    followUps.push(
      (async () => {
        const cleanTitle = title.replace(/\s*\([^)]*\)$/, "").trim();
        const slug = encodeURIComponent(title.replace(/ /g, "_"));
        const [sum, imdbHint] = await Promise.all([
          fetchJsonSafe(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`, 4500),
          fetchJsonSafe(
            `https://v3.sg.media-imdb.com/suggestion/${(cleanTitle.toLowerCase().match(/[a-z0-9]/) || ["a"])[0]}/${encodeURIComponent(
              cleanTitle.toLowerCase()
            )}.json`,
            4500
          ),
        ]);
        const extract = (sum && sum.extract) || "";
        const lead = extract.slice(0, 220);
        if (!extract) return;
        if (/\bis an?\s+(?:[a-z-]+\s+){0,3}(?:actor|actress|filmmaker|film director|director|producer|singer|writer|politician)\b/i.test(lead)) return;
        if (!/\b(film|movie|television series|tv series|drama series|miniseries|sitcom|web series|animated series)\b/i.test(lead)) return;
        const imdbHit = imdbHint && Array.isArray(imdbHint.d) ? imdbHint.d.find(x => x.id && x.id.startsWith("tt")) : null;
        const wikiPoster = (sum && sum.thumbnail && sum.thumbnail.source) || "";
        const imdbPoster =
          imdbHit && imdbHit.i && imdbHit.i.imageUrl
            ? imdbHit.i.imageUrl.replace("._V1_.jpg", "._V1_UX420_.jpg")
            : "";
        const isKdrama = /south korean|k-drama|korean.*series/i.test(extract);
        const isTv = /television series|tv series|miniseries|drama series/i.test(extract);
        const yearMatch = extract.match(/\b(19\d\d|20[0-2]\d)\b/);
        remoteResults.push({
          id: imdbHit ? `imdb-${imdbHit.id}` : `wiki-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          title: cleanTitle,
          type: isKdrama ? "K-Drama" : isTv ? "TV Series" : "Movie",
          year: imdbHit?.y || (yearMatch ? Number(yearMatch[1]) : 2024),
          runtime: isTv || isKdrama ? "Series" : "Feature",
          genres: guessGenres(extract),
          score: "IMDb",
          poster: imdbPoster || wikiPoster,
          why: extract.slice(0, 145),
          cast: imdbHit?.s || "",
          director: "",
          otts: [["Check Regional OTT", "JustWatch"]],
        });
      })()
    );
  });

  await Promise.allSettled(followUps);

  // Deduplicate and rank exact/prefix title matches and local/person matches ahead of loose fuzzy hits
  const qLower = q.toLowerCase();
  const qTokens = qLower.split(/\s+/).filter(Boolean);
  const seen = new Set();
  const tagged = [];

  const pushUnique = (item, sourceRank) => {
    const key = `${item.title.toLowerCase().replace(/[^a-z0-9]/g, "")}-${item.type}`;
    if (seen.has(key)) return;
    seen.add(key);
    const tLow = item.title.toLowerCase();
    let titleTier = 0;
    if (tLow === qLower) titleTier = 6;
    else if (tLow.startsWith(qLower)) titleTier = sourceRank === 3 ? 5.2 : 4.8;
    else if (sourceRank === 3) titleTier = 4.2; // verified local title/director/actor/context match
    else if (sourceRank === 2) titleTier = 3.6; // verified actor/director credit from TVMaze/IMDb
    else if (qTokens.length && qTokens.every(tok => tLow.includes(tok))) titleTier = 3.0;
    const posterBonus = item.poster ? 0.4 : 0;
    tagged.push({ item, score: titleTier + posterBonus, order: tagged.length });
  };

  localMatches.forEach(item => pushUnique(item, 3));
  personCreditsResults.forEach(item => pushUnique(item, 2));
  remoteResults.forEach(item => pushUnique(item, 1));

  tagged.sort((a, b) => (b.score - a.score) || (a.order - b.order));
  const merged = tagged.map(entry => entry.item);

  if (imdbData && merged.length) {
    setCached(cacheKey, merged);
  }
  return filterItems(merged, {
    ...filters,
    sort: filters.sort && filters.sort !== "top-recent" ? filters.sort : "relevance",
  });
}

/**
 * Fetch extra broad TV / K-Drama catalog pages from TVMaze when browsing
 * so Browse shows more than just the initial 19 titles.
 */
async function getBroadTvAdditions() {
  const cached = getCached("broad_tv_v3");
  if (cached) return cached;

  const targets = [
    { q: "Guardian: The Lonely and Great God", preferKorean: true },
    { q: "Vincenzo", preferKorean: true },
    { q: "All of Us Are Dead", preferKorean: true },
    { q: "Reply 1988", preferKorean: true },
    { q: "Hospital Playlist", preferKorean: true },
    { q: "Breaking Bad", preferKorean: false },
    { q: "Dark", preferKorean: false },
    { q: "Stranger Things", preferKorean: false },
    { q: "Succession", preferKorean: false },
    { q: "Mirzapur", preferKorean: false },
  ];

  // Fetch in two gentle batches so TVMaze rate limits don't drop parallel requests
  const batch1 = await Promise.all(
    targets.slice(0, 5).map(t => fetchJsonSafe(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(t.q)}`, 6000))
  );
  const batch2 = await Promise.all(
    targets.slice(5).map(t => fetchJsonSafe(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(t.q)}`, 6000))
  );
  const responses = [...batch1, ...batch2];

  const extra = [];
  const seen = new Set(ALL_SEED_TITLES.map(x => x.title.toLowerCase()));
  responses.forEach((arr, idx) => {
    if (!Array.isArray(arr) || !arr.length) return;
    const { preferKorean } = targets[idx];
    const picked = preferKorean
      ? arr.find(e => e?.show?.language === "Korean" && e?.show?.image)?.show
        || arr.find(e => e?.show?.language === "Korean")?.show
        || arr[0].show
      : arr.find(e => e?.show?.image)?.show || arr[0].show;
    const norm = normalizeTvMazeShow(picked);
    if (norm && norm.poster && !seen.has(norm.title.toLowerCase())) {
      seen.add(norm.title.toLowerCase());
      extra.push(norm);
    }
  });
  if (extra.length >= 6) {
    setCached("broad_tv_v3", extra);
  }
  return extra;
}

function filterItems(items, { type = "All", genre = "All", ott = "All", sort = "top-recent" } = {}) {
  let out = items.filter(m => {
    const tOk = !type || type === "All" || m.type === type;
    const gOk = !genre || genre === "All" || (m.genres || []).includes(genre);
    const oOk = !ott || ott === "All" || (m.otts || []).some(([n]) => n === ott);
    return tOk && gOk && oOk;
  });

  if (sort === "top-recent") {
    out = [...out].sort((a, b) => {
      const aTier = (a.year || 0) >= 2026 ? 2 : (a.year || 0) >= 2024 ? 1 : 0;
      const bTier = (b.year || 0) >= 2026 ? 2 : (b.year || 0) >= 2024 ? 1 : 0;
      return (bTier - aTier) || ((parseFloat(b.score) || 7.4) - (parseFloat(a.score) || 7.4));
    });
  } else if (sort === "rating") {
    out = [...out].sort((a, b) => (parseFloat(b.score) || 7.4) - (parseFloat(a.score) || 7.4));
  } else if (sort === "newest") {
    out = [...out].sort((a, b) => (b.year || 0) - (a.year || 0) || ((parseFloat(b.score) || 7.4) - (parseFloat(a.score) || 7.4)));
  }
  return out;
}

export async function browseCatalog({ type = "All", genre = "All", ott = "All", q = "", sort = "top-recent" } = {}) {
  if (q && q.trim()) {
    return await searchAllSources(q, { type, genre, ott, sort });
  }
  const extraTv = await getBroadTvAdditions();
  const combined = [...TONIGHT_PICKS, ...BROWSE_CATALOG, ...extraTv];
  return filterItems(combined, { type, genre, ott, sort });
}
