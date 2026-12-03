-- PostgreSQL schema. The database itself enforces the rules below.
-- Apply with: npm run db:init   (safe to run repeatedly)

CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name   VARCHAR(100) NOT NULL,
  email       VARCHAR(254) NOT NULL UNIQUE,                                         -- duplicate -> error 23505
  role        TEXT NOT NULL DEFAULT 'Member' CHECK (role IN ('Member', 'Admin')),     -- invalid -> error 23514
  status      TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
