-- +goose Up
-- Create booking status enum
CREATE TYPE booking_status AS ENUM ('PENDING','CONFIRMED','RESCHEDULED','CANCELED');

-- Create availability table
CREATE TABLE availability (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pt_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  weekday INT NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  location VARCHAR(120),
  session_type VARCHAR(24),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (start_time < end_time)
);

-- Create bookings table
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pt_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  client_id UUID NULL REFERENCES clients(id) ON DELETE CASCADE,
  status booking_status NOT NULL DEFAULT 'PENDING',
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  location VARCHAR(120),
  session_type VARCHAR(24),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (start_at < end_at)
);

-- Create indexes for better performance
CREATE INDEX idx_availability_pt_id ON availability(pt_id);
CREATE INDEX idx_availability_weekday ON availability(weekday);
CREATE INDEX idx_bookings_pt_id ON bookings(pt_id);
CREATE INDEX idx_bookings_client_id ON bookings(client_id);
CREATE INDEX idx_bookings_start_at ON bookings(start_at);
CREATE INDEX idx_bookings_status ON bookings(status);

-- +goose Down
DROP INDEX IF EXISTS idx_bookings_status;
DROP INDEX IF EXISTS idx_bookings_start_at;
DROP INDEX IF EXISTS idx_bookings_client_id;
DROP INDEX IF EXISTS idx_bookings_pt_id;
DROP INDEX IF EXISTS idx_availability_weekday;
DROP INDEX IF EXISTS idx_availability_pt_id;

DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS availability;
DROP TYPE IF EXISTS booking_status;