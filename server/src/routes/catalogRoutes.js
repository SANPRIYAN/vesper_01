import { Router } from "express";
import { TONIGHT_PICKS } from "../data/catalog.js";
import { browseCatalog, searchAllSources } from "../services/discoveryService.js";

const router = Router();

router.get("/tonight", (_req, res) => {
  res.json({ items: TONIGHT_PICKS });
});

router.get("/browse", async (req, res) => {
  try {
    const { type = "All", genre = "All", ott = "All", q = "", sort = "top-recent" } = req.query;
    const items = await browseCatalog({ type, genre, ott, q, sort });
    return res.json({ items });
  } catch (err) {
    console.error("browse error:", err);
    return res.status(500).json({ error: "Failed to browse titles." });
  }
});

router.get("/search", async (req, res) => {
  try {
    const { q = "", type = "All", genre = "All", ott = "All" } = req.query;
    const items = await searchAllSources(q, { type, genre, ott });
    return res.json({ items });
  } catch (err) {
    console.error("search error:", err);
    return res.status(500).json({ error: "Search request failed." });
  }
});

export default router;
