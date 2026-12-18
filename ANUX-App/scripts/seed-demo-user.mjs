import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import pg from "pg";

const { Pool } = pg;
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to seed the demo account.");
}

const databaseHost = new URL(databaseUrl).hostname;
const usesLocalDatabase = ["localhost", "127.0.0.1", "::1", "postgres"].includes(databaseHost);
const pool = new Pool({
  connectionString: databaseUrl,
  ssl: usesLocalDatabase ? false : { rejectUnauthorized: false },
});

try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS anux_users (
      id UUID PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      verified_at TIMESTAMPTZ,
      goal TEXT,
      learning_plan JSONB NOT NULL DEFAULT '{}'::jsonb,
      solved JSONB NOT NULL DEFAULT '[]'::jsonb,
      activity JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const passwordHash = await bcrypt.hash("demopass", 12);
  await pool.query(
    `INSERT INTO anux_users (id, name, email, password_hash, verified_at)
     VALUES ($1, $2, $3, $4, NOW())
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name,
           password_hash = EXCLUDED.password_hash,
           verified_at = NOW(),
           updated_at = NOW()`,
    [crypto.randomUUID(), "demo_user", "demo@gmail.com", passwordHash],
  );

  console.log("Demo user is ready.");
} finally {
  await pool.end();
}
