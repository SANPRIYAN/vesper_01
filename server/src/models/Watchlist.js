import mongoose from "mongoose";

const watchlistItemSchema = new mongoose.Schema(
  {
    externalId: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["Movie", "K-Drama", "TV Series"],
      default: "Movie",
    },
    year: { type: Number, default: 2024 },
    runtime: { type: String, default: "" },
    genres: { type: [String], default: ["Drama"] },
    score: { type: String, default: "" },
    poster: { type: String, default: "" },
    why: { type: String, default: "" },
    cast: { type: String, default: "" },
    director: { type: String, default: "" },
    otts: { type: [[String]], default: [] },
    watched: { type: Boolean, default: false },
    rating: { type: Number, min: 1, max: 10 },
    note: { type: String, default: "", maxlength: 400 },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const watchlistSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 40,
    },
    items: {
      type: [watchlistItemSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export const Watchlist = mongoose.model("Watchlist", watchlistSchema);
