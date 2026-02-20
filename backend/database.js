require("dotenv").config();
const { Pool } = require("pg");

const DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgresql://postgres:postgres@localhost:5432/recruitment_db";

const pool = new Pool({
  connectionString: DATABASE_URL,
});

function getPool() {
  return pool;
}

async function setupDatabase() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS plans (
        id SERIAL PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        description TEXT NOT NULL,
        price REAL NOT NULL,
        cv_limit INTEGER NOT NULL,
        duration_days INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        company_name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        plan_id INTEGER DEFAULT 1 REFERENCES plans(id),
        subscription_status TEXT DEFAULT 'active',
        subscription_end_date TIMESTAMPTZ,
        cv_quota_limit INTEGER DEFAULT 5,
        cv_quota_used INTEGER DEFAULT 0,
        sector TEXT,
        company_size TEXT,
        logo_url TEXT,
        stripe_customer_id TEXT,
        stripe_subscription_id TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS jobs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        required_skills TEXT,
        experience TEXT,
        status TEXT NOT NULL DEFAULT 'open',
        date_created TEXT NOT NULL,
        cv_received INTEGER DEFAULT 0,
        shortlisted INTEGER DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS candidates (
        id SERIAL PRIMARY KEY,
        job_id INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        score INTEGER,
        status TEXT NOT NULL DEFAULT 'new',
        summary TEXT,
        email TEXT,
        phone TEXT,
        location TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS team_members (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        role TEXT NOT NULL,
        date_added TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS subscription_payments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        plan_id INTEGER NOT NULL REFERENCES plans(id),
        amount INTEGER NOT NULL,
        currency TEXT NOT NULL DEFAULT 'XOF',
        status TEXT NOT NULL DEFAULT 'paid',
        period_start TIMESTAMPTZ NOT NULL,
        period_end TIMESTAMPTZ NOT NULL,
        payment_mode TEXT NOT NULL DEFAULT 'mock',
        invoice_number TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
      ALTER TABLE jobs ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
      ALTER TABLE candidates ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
    `);

    await client.query(`
      UPDATE users SET created_at = NOW() WHERE created_at IS NULL;
      UPDATE jobs SET created_at = COALESCE(created_at, date_created::timestamptz) WHERE created_at IS NULL;
      UPDATE candidates SET created_at = NOW() WHERE created_at IS NULL;
    `);

    await client.query(`
      INSERT INTO plans (id, name, description, price, cv_limit, duration_days)
      VALUES
        (1, 'Standard', 'Plan standard avec toutes les fonctionnalités de base.', 25000, 2000, 30),
        (2, 'Pro', 'Plan professionnel avec plus de CV et support prioritaire.', 50000, 10000, 30),
        (3, 'Enterprise', 'Plan entreprise personnalisé.', 100000, -1, 30)
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        price = EXCLUDED.price,
        cv_limit = EXCLUDED.cv_limit,
        duration_days = EXCLUDED.duration_days;
    `);

    console.log("La base de données PostgreSQL est prête.");
  } finally {
    client.release();
  }
}

module.exports = { getPool, setupDatabase };

