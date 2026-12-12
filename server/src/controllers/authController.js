import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { Watchlist } from "../models/Watchlist.js";

function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

function serializeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    favoriteGenres: user.favoriteGenres || [],
    region: user.region || "IN",
  };
}

export async function register(req, res) {
  try {
    const { name = "", email = "", password = "" } = req.body;
    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();

    if (cleanName.length < 2) {
      return res.status(400).json({ error: "Name must be at least 2 characters." });
    }
    if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      return res.status(400).json({ error: "Please provide a valid email address." });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const exists = await User.findOne({ email: cleanEmail });
    if (exists) {
      return res.status(409).json({ error: "An account with that email already exists." });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({ name: cleanName, email: cleanEmail, passwordHash });
    await Watchlist.create({ userId: user._id, name: "My Watchlist", items: [] });

    const token = signToken(user._id);
    return res.status(201).json({ token, user: serializeUser(user) });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ error: "Could not register account." });
  }
}

export async function login(req, res) {
  try {
    const { email = "", password = "" } = req.body;
    const cleanEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail }).select("+passwordHash");

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const listCount = await Watchlist.countDocuments({ userId: user._id });
    if (listCount === 0) {
      await Watchlist.create({ userId: user._id, name: "My Watchlist", items: [] });
    }

    const token = signToken(user._id);
    return res.json({ token, user: serializeUser(user) });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Could not log in." });
  }
}

export async function getMe(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }
    return res.json({ user: serializeUser(user) });
  } catch (err) {
    console.error("GetMe error:", err);
    return res.status(500).json({ error: "Could not fetch profile." });
  }
}

export async function updatePreferences(req, res) {
  try {
    const { favoriteGenres, region } = req.body;
    const update = {};
    if (Array.isArray(favoriteGenres)) {
      update.favoriteGenres = favoriteGenres.map(g => String(g).trim()).filter(Boolean).slice(0, 10);
    }
    if (typeof region === "string" && region.trim()) {
      update.region = region.trim().toUpperCase().slice(0, 4);
    }
    const user = await User.findByIdAndUpdate(req.userId, update, { new: true });
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }
    return res.json({ user: serializeUser(user) });
  } catch (err) {
    console.error("UpdatePreferences error:", err);
    return res.status(500).json({ error: "Could not update preferences." });
  }
}
