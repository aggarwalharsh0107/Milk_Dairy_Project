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

app.get("/api/health", async (request, response) => {
  try {
    await pool.query("SELECT 1");
    response.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Database health check failed:", error.message);
    response.status(503).json({ status: "error", database: "disconnected" });
  }
});

app.get("/api/state", async (request, response) => {
  try {
    const [stateResult, customersResult, suppliersResult] = await Promise.all([
      pool.query("SELECT data FROM app_state WHERE id = 'default'"),
      pool.query("SELECT id, name, phone, address, quantity, rate, shift, status FROM customers ORDER BY id"),
      pool.query("SELECT id, name, phone, rate, status FROM suppliers ORDER BY id"),
    ]);

    const savedData = stateResult.rows[0]?.data;
    if (!savedData && customersResult.rowCount === 0 && suppliersResult.rowCount === 0) {
      return response.json({ state: null });
    }

    response.json({
      state: {
        ...(savedData || {}),
        customers: customersResult.rows.map((customer) => ({
          ...customer,
          quantity: customer.quantity === null ? null : Number(customer.quantity),
          rate: Number(customer.rate),
        })),
        suppliers: suppliersResult.rows.map((supplier) => ({
          ...supplier,
          rate: Number(supplier.rate),
        })),
      },
    });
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

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    for (const customer of state.customers) {
      await client.query(
        `INSERT INTO customers (id, name, phone, address, quantity, rate, shift, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name, phone = EXCLUDED.phone, address = EXCLUDED.address,
           quantity = EXCLUDED.quantity, rate = EXCLUDED.rate, shift = EXCLUDED.shift,
           status = EXCLUDED.status`,
        [customer.id, customer.name, customer.phone, customer.address ?? null,
          customer.quantity ?? null, customer.rate, customer.shift ?? null, customer.status],
      );
    }

    for (const supplier of state.suppliers) {
      await client.query(
        `INSERT INTO suppliers (id, name, phone, rate, status)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name, phone = EXCLUDED.phone, rate = EXCLUDED.rate,
           status = EXCLUDED.status`,
        [supplier.id, supplier.name, supplier.phone, supplier.rate, supplier.status],
      );
    }

    await client.query(
      `INSERT INTO app_state (id, data, updated_at)
       VALUES ('default', $1::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
      [JSON.stringify({ deliveries: state.deliveries, transactions: state.transactions })],
    );

    await client.query("COMMIT");
    response.json({ saved: true });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Could not save app state:", error.message);
    response.status(500).json({ error: "Could not save app data." });
  } finally {
    client.release();
  }
});

async function migrateExistingLists() {
  const existing = await pool.query("SELECT data FROM app_state WHERE id = 'default'");
  const data = existing.rows[0]?.data;
  if (!data) return;

  if (Array.isArray(data.customers)) {
    await pool.query(
      `INSERT INTO customers (id, name, phone, address, quantity, rate, shift, status)
       SELECT id, name, phone, address, quantity, rate, shift, status
       FROM jsonb_to_recordset($1::jsonb) AS item(
         id integer, name text, phone text, address text,
         quantity numeric, rate numeric, shift text, status text
       )
       ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(data.customers)],
    );
  }

  if (Array.isArray(data.suppliers)) {
    await pool.query(
      `INSERT INTO suppliers (id, name, phone, rate, status)
       SELECT id, name, phone, rate, status
       FROM jsonb_to_recordset($1::jsonb) AS item(
         id integer, name text, phone text, rate numeric, status text
       )
       ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(data.suppliers)],
    );
  }
}

async function start() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS app_state (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        address TEXT,
        quantity NUMERIC(10, 2),
        rate NUMERIC(10, 2) NOT NULL,
        shift TEXT,
        status TEXT NOT NULL
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS suppliers (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        rate NUMERIC(10, 2) NOT NULL,
        status TEXT NOT NULL
      )
    `);
    await migrateExistingLists();

    app.listen(port, () => {
      console.log(`Server is running at http://localhost:${port}`);
      console.log(`Connected to PostgreSQL database "${process.env.DB_NAME || "dairyflow"}".`);
    });
  } catch (error) {
    console.error("Could not start the database-backed server:", error.message);
    process.exitCode = 1;
    await pool.end();
  }
}

start();
