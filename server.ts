import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("zen.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS mood_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mood TEXT NOT NULL,
    score INTEGER NOT NULL,
    note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  
  CREATE TABLE IF NOT EXISTS user_profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT DEFAULT 'Korisnik',
    language TEXT DEFAULT 'bs',
    theme TEXT DEFAULT 'dark'
  );

  INSERT OR IGNORE INTO user_profile (id, name) VALUES (1, 'Korisnik');
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/moods", (req, res) => {
    const moods = db.prepare("SELECT * FROM mood_logs ORDER BY created_at DESC LIMIT 30").all();
    res.json(moods);
  });

  app.post("/api/moods", (req, res) => {
    const { mood, score, note } = req.body;
    const info = db.prepare("INSERT INTO mood_logs (mood, score, note) VALUES (?, ?, ?)").run(mood, score, note);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/profile", (req, res) => {
    const profile = db.prepare("SELECT * FROM user_profile WHERE id = 1").get();
    res.json(profile);
  });

  app.post("/api/profile", (req, res) => {
    const { name, language, theme } = req.body;
    db.prepare("UPDATE user_profile SET name = ?, language = ?, theme = ? WHERE id = 1").run(name, language, theme);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
