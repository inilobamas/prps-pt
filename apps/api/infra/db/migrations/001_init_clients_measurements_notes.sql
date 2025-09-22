-- +goose Up
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table for authentication
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(16) NOT NULL CHECK (role IN ('CLIENT', 'PT', 'OWNER')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create clients table
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NULL REFERENCES users(id) ON DELETE SET NULL,
  full_name VARCHAR(100) NOT NULL,
  age INT NULL CHECK (age >= 10),
  gender VARCHAR(16) NULL,
  height_cm NUMERIC(5,2) NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create measurements table
CREATE TABLE measurements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  taken_at DATE NOT NULL,
  category VARCHAR(24) NOT NULL CHECK (category IN ('Body', 'Strength', 'Endurance', 'Custom')),
  name VARCHAR(50) NOT NULL,
  value NUMERIC(10,3) NOT NULL,
  unit VARCHAR(16) NOT NULL,
  UNIQUE (client_id, taken_at, category, name)
);

-- Create notes table
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  author_pt_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content VARCHAR(500) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_measurements_client_id ON measurements(client_id);
CREATE INDEX idx_measurements_taken_at ON measurements(taken_at);
CREATE INDEX idx_notes_client_id ON notes(client_id);
CREATE INDEX idx_notes_author_pt_id ON notes(author_pt_id);

-- +goose Down
DROP INDEX IF EXISTS idx_notes_author_pt_id;
DROP INDEX IF EXISTS idx_notes_client_id;
DROP INDEX IF EXISTS idx_measurements_taken_at;
DROP INDEX IF EXISTS idx_measurements_client_id;
DROP INDEX IF EXISTS idx_clients_user_id;

DROP TABLE IF EXISTS notes;
DROP TABLE IF EXISTS measurements;
DROP TABLE IF EXISTS clients;
DROP TABLE IF EXISTS users;

DROP EXTENSION IF EXISTS "uuid-ossp";