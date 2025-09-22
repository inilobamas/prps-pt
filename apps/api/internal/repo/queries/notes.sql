-- name: CreateNote :one
INSERT INTO notes (client_id, author_pt_id, content)
VALUES ($1, $2, $3)
RETURNING *;

-- name: ListNotesByClient :many
SELECT * FROM notes 
WHERE client_id = $1 
ORDER BY created_at DESC;

-- name: DeleteNote :exec
DELETE FROM notes WHERE id = $1;