import { Watchlist } from "../models/Watchlist.js";

function serializeList(doc) {
  return {
    id: String(doc._id),
    name: doc.name,
    items: (doc.items || []).map(item => ({
      itemId: String(item._id),
      id: item.externalId,
      title: item.title,
      type: item.type,
      year: item.year,
      runtime: item.runtime,
      genres: item.genres,
      score: item.score,
      poster: item.poster,
      why: item.why,
      cast: item.cast,
      director: item.director,
      otts: item.otts,
      watched: Boolean(item.watched),
      rating: item.rating ?? null,
      note: item.note || "",
      addedAt: item.addedAt,
    })),
  };
}

export async function getWatchlists(req, res) {
  try {
    let lists = await Watchlist.find({ userId: req.userId }).sort({ createdAt: 1 });
    if (!lists.length) {
      const def = await Watchlist.create({ userId: req.userId, name: "My Watchlist", items: [] });
      lists = [def];
    }
    return res.json({ lists: lists.map(serializeList) });
  } catch (err) {
    console.error("getWatchlists error:", err);
    return res.status(500).json({ error: "Failed to load watchlists." });
  }
}

export async function createWatchlist(req, res) {
  try {
    const cleanName = String(req.body.name || "").trim();
    if (!cleanName) {
      return res.status(400).json({ error: "Watchlist name is required." });
    }
    const created = await Watchlist.create({ userId: req.userId, name: cleanName.slice(0, 40), items: [] });
    return res.status(201).json({ list: serializeList(created) });
  } catch (err) {
    console.error("createWatchlist error:", err);
    return res.status(500).json({ error: "Could not create watchlist." });
  }
}

export async function renameWatchlist(req, res) {
  try {
    const cleanName = String(req.body.name || "").trim();
    if (!cleanName) {
      return res.status(400).json({ error: "New name is required." });
    }
    const updated = await Watchlist.findOneAndUpdate(
      { _id: req.params.listId, userId: req.userId },
      { name: cleanName.slice(0, 40) },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Watchlist not found." });
    return res.json({ list: serializeList(updated) });
  } catch (err) {
    console.error("renameWatchlist error:", err);
    return res.status(500).json({ error: "Could not rename watchlist." });
  }
}

export async function deleteWatchlist(req, res) {
  try {
    const total = await Watchlist.countDocuments({ userId: req.userId });
    if (total <= 1) {
      return res.status(400).json({ error: "At least one watchlist must remain." });
    }
    const removed = await Watchlist.findOneAndDelete({ _id: req.params.listId, userId: req.userId });
    if (!removed) return res.status(404).json({ error: "Watchlist not found." });
    return res.json({ deletedId: String(removed._id) });
  } catch (err) {
    console.error("deleteWatchlist error:", err);
    return res.status(500).json({ error: "Could not delete watchlist." });
  }
}

export async function addItem(req, res) {
  try {
    const list = await Watchlist.findOne({ _id: req.params.listId, userId: req.userId });
    if (!list) return res.status(404).json({ error: "Watchlist not found." });

    const payload = req.body;
    const externalId = String(payload.id || payload.externalId || "").trim();
    const title = String(payload.title || "").trim();
    if (!externalId || !title) {
      return res.status(400).json({ error: "Title and id are required." });
    }

    const exists = list.items.some(x => x.externalId === externalId);
    if (exists) {
      return res.status(409).json({ error: "Already in this watchlist.", list: serializeList(list) });
    }

    list.items.push({
      externalId,
      title,
      type: ["Movie", "K-Drama", "TV Series"].includes(payload.type) ? payload.type : "Movie",
      year: Number(payload.year) || new Date().getFullYear(),
      runtime: String(payload.runtime || ""),
      genres: Array.isArray(payload.genres) && payload.genres.length ? payload.genres : ["Drama"],
      score: String(payload.score || ""),
      poster: String(payload.poster || ""),
      why: String(payload.why || payload.desc || ""),
      cast: String(payload.cast || ""),
      director: String(payload.director || ""),
      otts: Array.isArray(payload.otts) ? payload.otts : [],
      watched: Boolean(payload.watched),
    });

    await list.save();
    return res.status(201).json({ list: serializeList(list) });
  } catch (err) {
    console.error("addItem error:", err);
    return res.status(500).json({ error: "Could not save item to watchlist." });
  }
}

export async function updateItem(req, res) {
  try {
    const list = await Watchlist.findOne({ _id: req.params.listId, userId: req.userId });
    if (!list) return res.status(404).json({ error: "Watchlist not found." });

    const item = list.items.find(x => x.externalId === req.params.externalId || String(x._id) === req.params.externalId);
    if (!item) return res.status(404).json({ error: "Item not found in watchlist." });

    if (typeof req.body.watched === "boolean") item.watched = req.body.watched;
    if (typeof req.body.note === "string") item.note = req.body.note.slice(0, 400);
    if (req.body.rating !== undefined) {
      const r = Number(req.body.rating);
      if (r >= 1 && r <= 10) item.rating = r;
    }

    await list.save();
    return res.json({ list: serializeList(list) });
  } catch (err) {
    console.error("updateItem error:", err);
    return res.status(500).json({ error: "Could not update item." });
  }
}

export async function removeItem(req, res) {
  try {
    const list = await Watchlist.findOne({ _id: req.params.listId, userId: req.userId });
    if (!list) return res.status(404).json({ error: "Watchlist not found." });

    const before = list.items.length;
    list.items = list.items.filter(
      x => x.externalId !== req.params.externalId && String(x._id) !== req.params.externalId
    );
    if (list.items.length === before) {
      return res.status(404).json({ error: "Item not found." });
    }

    await list.save();
    return res.json({ list: serializeList(list) });
  } catch (err) {
    console.error("removeItem error:", err);
    return res.status(500).json({ error: "Could not remove item." });
  }
}
