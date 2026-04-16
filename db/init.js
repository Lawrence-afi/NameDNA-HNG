import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  host: "pg-c15d963-okonlawrence00-541.a.aivencloud.com",
  port: 20103,
  user: "avnadmin",
  password: "AVNS_Lglf7ZNP45Vw0mK92DB",
  database: "defaultdb",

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
