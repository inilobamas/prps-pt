-- name: CreateClient :one
INSERT INTO clients (full_name, age, gender, height_cm)
VALUES ($1, $2, $3, $4)
RETURNING *;

-- name: UpdateClient :one
UPDATE clients 
SET full_name = $2, age = $3, gender = $4, height_cm = $5, updated_at = NOW()
WHERE id = $1 
RETURNING *;

-- name: DeleteClient :exec
DELETE FROM clients WHERE id = $1;

-- name: GetClient :one
SELECT * FROM clients WHERE id = $1;

-- name: ListClients :many
SELECT c.*, 
       MAX(m.taken_at) as last_measurement_at
FROM clients c
LEFT JOIN measurements m ON c.id = m.client_id
GROUP BY c.id, c.user_id, c.full_name, c.age, c.gender, c.height_cm, c.created_at, c.updated_at
ORDER BY c.created_at DESC
LIMIT $1 OFFSET $2;

-- name: CountClients :one
SELECT COUNT(*) FROM clients;