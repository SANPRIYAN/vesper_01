import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  getWatchlists,
  createWatchlist,
  renameWatchlist,
  deleteWatchlist,
  addItem,
  updateItem,
  removeItem,
} from "../controllers/watchlistController.js";

const router = Router();
router.use(requireAuth);

router.get("/", getWatchlists);
router.post("/", createWatchlist);
router.patch("/:listId", renameWatchlist);
router.delete("/:listId", deleteWatchlist);
router.post("/:listId/items", addItem);
router.patch("/:listId/items/:externalId", updateItem);
router.delete("/:listId/items/:externalId", removeItem);

export default router;
