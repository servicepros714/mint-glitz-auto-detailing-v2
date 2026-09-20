-- Reference only. The Worker creates this itself (IF NOT EXISTS) on first booking/availability call.
-- Safe to run in the D1 console if you want the table to exist up front.
CREATE TABLE IF NOT EXISTS bookings (id TEXT PRIMARY KEY, date TEXT, time TEXT, service TEXT, name TEXT, phone TEXT, email TEXT, vehicle TEXT, address TEXT, notes TEXT, source TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP, status TEXT DEFAULT 'Confirmed', reschedule_date TEXT, reschedule_time TEXT, notes2 TEXT, original_date TEXT, original_time TEXT, payment_status TEXT);
CREATE INDEX IF NOT EXISTS idx_bookings_source_date ON bookings (source, date);
