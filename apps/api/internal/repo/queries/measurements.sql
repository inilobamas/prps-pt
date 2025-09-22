-- name: CreateMeasurement :one
INSERT INTO measurements (client_id, taken_at, category, name, value, unit)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING *;

-- name: ListMeasurementsByClient :many
SELECT * FROM measurements
WHERE client_id = $1
ORDER BY taken_at ASC, name ASC;

-- name: ListMeasurementsByClientAndCategory :many
SELECT * FROM measurements
WHERE client_id = $1 AND category = $2
ORDER BY taken_at ASC, name ASC;

-- name: DeleteMeasurement :exec
DELETE FROM measurements WHERE id = $1;

-- name: GetMeasurementsByClientAndDateRange :many
SELECT * FROM measurements
WHERE client_id = $1 
  AND taken_at >= $2 
  AND taken_at <= $3
ORDER BY taken_at ASC, name ASC;