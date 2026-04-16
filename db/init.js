import dotenv from "dotenv";
import pkg from "pg";
const { Pool } = pkg;

dotenv.config();

const requiredVars = [
  "PG_HOST",
  "PG_PORT",
  "PG_USER",
  "PG_PASSWORD",
  "PG_DATABASE",
];

const missing = requiredVars.filter((name) => !process.env[name]);
if (missing.length > 0) {
  throw new Error(`Missing required env vars: ${missing.join(", ")}`);
}

const pool = new Pool({
  host: process.env.PG_HOST,
  port: Number(process.env.PG_PORT),
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
  database: process.env.PG_DATABASE,
  ssl: {
    rejectUnauthorized: false, // required for Aiven
  },
});

const createTableQuery = `
  CREATE TABLE IF NOT EXISTS profile (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    gender TEXT,
    gender_probability NUMERIC(3,2),
    sample_size INTEGER,
    age INTEGER,
    age_group TEXT,
    country_id TEXT,
    country_probability NUMERIC(3,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );
`;

export async function initDB() {
  try {
    console.log("Initializing database...");

    await pool.query(createTableQuery);

    console.log("✅ Profile table ready");
  } catch (err) {
    console.error("❌ DB init error:", err);
  }
}

export default pool;
