-- name: CreateAvailability :one
INSERT INTO availability (pt_id, weekday, start_time, end_time, location, session_type)
VALUES ($1, $2, $3, $4, $5, $6) 
RETURNING *;

-- name: ListAvailabilityByPT :many
SELECT * FROM availability 
WHERE pt_id = $1 
ORDER BY weekday, start_time;

-- name: GetAvailability :one
SELECT * FROM availability WHERE id = $1;

-- name: UpdateAvailability :one
UPDATE availability 
SET weekday = $2, start_time = $3, end_time = $4, location = $5, session_type = $6
WHERE id = $1 
RETURNING *;

-- name: DeleteAvailability :exec
DELETE FROM availability WHERE id = $1;

-- name: CreateBooking :one
INSERT INTO bookings (pt_id, client_id, status, start_at, end_at, location, session_type)
VALUES ($1, $2, $3, $4, $5, $6, $7) 
RETURNING *;

-- name: UpdateBookingStatus :one
UPDATE bookings 
SET status = $2 
WHERE id = $1 
RETURNING *;

-- name: GetBooking :one
SELECT * FROM bookings WHERE id = $1;

-- name: ListBookingsByPT :many
SELECT b.*, c.full_name as client_name
FROM bookings b
LEFT JOIN clients c ON c.id = b.client_id
WHERE b.pt_id = $1 
ORDER BY b.start_at DESC;

-- name: ListBookingsByClient :many
SELECT b.*, u.email as pt_email
FROM bookings b
LEFT JOIN users u ON u.id = b.pt_id
WHERE b.client_id = $1 
ORDER BY b.start_at DESC;

-- name: ListBookingsByDateRange :many
SELECT b.*, c.full_name as client_name, u.email as pt_email
FROM bookings b
LEFT JOIN clients c ON c.id = b.client_id
LEFT JOIN users u ON u.id = b.pt_id
WHERE b.start_at >= $1 AND b.start_at <= $2
ORDER BY b.start_at ASC;

-- name: CheckBookingConflict :many
SELECT * FROM bookings 
WHERE pt_id = $1 
  AND status IN ('PENDING', 'CONFIRMED')
  AND (
    (start_at <= $2 AND end_at > $2) OR
    (start_at < $3 AND end_at >= $3) OR
    (start_at >= $2 AND end_at <= $3)
  );