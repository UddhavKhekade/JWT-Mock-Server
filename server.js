import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";
const REFRESH_SECRET = process.env.REFRESH_SECRET || "dev-refresh-secret";
const ACCESS_EXPIRY = process.env.ACCESS_EXPIRY || "15m";

// In-memory stores (resets when container restarts)
const users = [];
const items = [];
const refreshTokens = new Set();

// Auth Middleware
function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid Authorization header" });
  }
  const token = header.split(" ")[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(403).json({ error: "Token expired or invalid" });
  }
}

// --- AUTH ROUTES ---

app.post("/auth/signup", async (req, res) => {
  const { email, password, name = "User" } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }
  if (users.find((u) => u.email === email)) {
    return res.status(409).json({ error: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = { id: String(users.length + 1), name, email, password: hashedPassword };
  users.push(user);

  res.status(201).json({ id: user.id, name: user.name, email: user.email });
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const payload = { id: user.id, email: user.email, name: user.name };
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_EXPIRY });
  const refreshToken = jwt.sign(payload, REFRESH_SECRET, { expiresIn: "7d" });
  refreshTokens.add(refreshToken);

  res.json({ accessToken, refreshToken, user: payload });
});

app.post("/auth/refresh", (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken || !refreshTokens.has(refreshToken)) {
    return res.status(403).json({ error: "Invalid refresh token" });
  }
  try {
    const user = jwt.verify(refreshToken, REFRESH_SECRET);
    const accessToken = jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: ACCESS_EXPIRY }
    );
    res.json({ accessToken });
  } catch {
    res.status(403).json({ error: "Refresh token expired" });
  }
});

app.get("/auth/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

// --- PROTECTED CRUD ROUTES (/api/items) ---

app.get("/api/items", authenticate, (req, res) => {
  res.json(items.filter((i) => i.ownerId === req.user.id));
});

app.post("/api/items", authenticate, (req, res) => {
  const item = { id: String(Date.now()), ownerId: req.user.id, ...req.body };
  items.push(item);
  res.status(201).json(item);
});

app.delete("/api/items/:id", authenticate, (req, res) => {
  const idx = items.findIndex((i) => i.id === req.params.id && i.ownerId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: "Item not found" });
  items.splice(idx, 1);
  res.json({ deleted: true });
});

// Health check
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "JWT Mock Server is running" });
});

app.listen(PORT, () => {
  console.log(`JWT Mock Server running on port ${PORT}`);
});
