const express = require("express");
const path = require("node:path");
const { Pool } = require("pg");

require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();
const port = 3000;
const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || "dairyflow",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD,
});

app.use(express.json({ limit: "1mb" }));

app.use("/api", (request, response, next) => {
  response.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
  response.setHeader("Access-Control-Allow-Methods", "GET, PUT, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (request.method === "OPTIONS") return response.sendStatus(204);
  next();
});

app.get("/api/health", (request, response) => {
  pool.query("SELECT 1")
    .then(() => response.json({ status: "ok", database: "connected" }))
    .catch((error) => {
      console.error("Database health check failed:", error.message);
      response.status(503).json({ status: "error", database: "disconnected" });
    });
});

app.get("/api/state", async (request, response) => {
  try {
    const result = await pool.query("SELECT data FROM app_state WHERE id = 'default'");
    response.json({ state: result.rows[0]?.data ?? null });
  } catch (error) {
    console.error("Could not load app state:", error.message);
    response.status(500).json({ error: "Could not load app data." });
  }
});

app.put("/api/state", async (request, response) => {
  const state = request.body;
  if (!state || !Array.isArray(state.customers) || !Array.isArray(state.suppliers) ||
      !Array.isArray(state.deliveries) || !Array.isArray(state.transactions)) {
    return response.status(400).json({ error: "Invalid app state." });
  }

  try {
    await pool.query(
      `INSERT INTO app_state (id, data, updated_at)
       VALUES ('default', $1::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
      [JSON.stringify(state)],
    );
    response.json({ saved: true });
  } catch (error) {
    console.error("Could not save app state:", error.message);
    response.status(500).json({ error: "Could not save app data." });
  }
});

async function start() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS app_state (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    app.listen(port, () => {
      console.log(`Server is running at http://localhost:${port}`);
      console.log(`Connected to PostgreSQL database "${process.env.DB_NAME || "dairyflow"}".`);
    });
  } catch (error) {
    console.error("Could not connect to PostgreSQL:", error.message);
    process.exitCode = 1;
    await pool.end();
  }
}

start();
