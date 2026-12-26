-- Full database schema. Safe to run again: it only creates what is missing.

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  clerk_id VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS drivers (
  id SERIAL PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  profile_image_url TEXT,
  car_image_url TEXT,
  car_seats INTEGER NOT NULL CHECK (car_seats > 0),
  rating NUMERIC(3, 2) CHECK (rating >= 0 AND rating <= 5)
);

CREATE TABLE IF NOT EXISTS rides (
  ride_id SERIAL PRIMARY KEY,
  origin_address VARCHAR(255) NOT NULL,
  destination_address VARCHAR(255) NOT NULL,
  origin_latitude NUMERIC(9, 6) NOT NULL,
  origin_longitude NUMERIC(9, 6) NOT NULL,
  destination_latitude NUMERIC(9, 6) NOT NULL,
  destination_longitude NUMERIC(9, 6) NOT NULL,
  ride_time INTEGER NOT NULL,
  fare_price NUMERIC(10, 2) NOT NULL CHECK (fare_price >= 0),
  payment_status VARCHAR(20) NOT NULL,
  driver_id INTEGER REFERENCES drivers (id),
  user_id VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(100) NOT NULL,
  driver_id INTEGER NOT NULL REFERENCES drivers (id),
  sender VARCHAR(10) NOT NULL CHECK (sender IN ('user', 'driver')),
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS messages_chat_idx ON messages (user_id, driver_id, id);
