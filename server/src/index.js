import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import watchlistRoutes from "./routes/watchlistRoutes.js";
import catalogRoutes from "./routes/catalogRoutes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../..");
const postersDir = path.join(rootDir, "posters");
const clientDistDir = path.join(rootDir, "client", "dist");

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map(s => s.trim());

app.use(
  cors({
    origin(origin, cb) {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^http:\/\/localhost:\d+$/.test(origin) ||
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin) ||
        /^https:\/\/[a-z0-9-]+\.onrender\.com$/i.test(origin)
      ) {
        cb(null, true);
      } else {
        cb(new Error("CORS origin blocked"));
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "vesper-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/watchlists", watchlistRoutes);
app.use("/api/catalog", catalogRoutes);

app.post("/api/contact", (req, res) => {
  const { name = "", email = "", message = "" } = req.body;
  if (String(name).trim().length < 2 || !String(email).includes("@") || String(message).trim().length < 4) {
    return res.status(400).json({ error: "Please complete all contact fields." });
  }
  return res.status(201).json({ ok: true, message: "Thanks! Your note was received by Vesper." });
});

// Serve local verified posters
app.use("/posters", express.static(postersDir));

// Serve built React app if available
if (fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/") || req.path.startsWith("/posters/")) return next();
    res.sendFile(path.join(clientDistDir, "index.html"));
  });
}

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(`Vesper API listening on http://localhost:${PORT}`);
});

async function initMongoWithRetry(attempt = 1) {
  try {
    await connectDB();
  } catch (err) {
    console.error(`MongoDB connect attempt ${attempt} failed:`, err.message);
    if (attempt < 5) {
      setTimeout(() => initMongoWithRetry(attempt + 1), 3000);
    }
  }
}

initMongoWithRetry();
