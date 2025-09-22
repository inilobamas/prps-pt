-- name: CreateProgram :one
INSERT INTO programs (author_pt_id, name, description, duration_weeks, is_template)
VALUES ($1, $2, $3, $4, $5) 
RETURNING *;

-- name: ListProgramsByAuthor :many
SELECT * FROM programs 
WHERE author_pt_id = $1 
ORDER BY created_at DESC;

-- name: GetProgram :one
SELECT * FROM programs WHERE id = $1;

-- name: UpdateProgram :one
UPDATE programs 
SET name = $2, description = $3, duration_weeks = $4, is_template = $5
WHERE id = $1 
RETURNING *;

-- name: DeleteProgram :exec
DELETE FROM programs WHERE id = $1;

-- name: CreateProgramExercise :one
INSERT INTO program_exercises (program_id, name, sets, reps, load_kg, rest_sec, notes)
VALUES ($1, $2, $3, $4, $5, $6, $7) 
RETURNING *;

-- name: ListProgramExercises :many
SELECT * FROM program_exercises 
WHERE program_id = $1 
ORDER BY id;

-- name: GetProgramExercise :one
SELECT * FROM program_exercises WHERE id = $1;

-- name: UpdateProgramExercise :one
UPDATE program_exercises 
SET name = $2, sets = $3, reps = $4, load_kg = $5, rest_sec = $6, notes = $7
WHERE id = $1 
RETURNING *;

-- name: DeleteProgramExercise :exec
DELETE FROM program_exercises WHERE id = $1;

-- name: AssignProgram :one
INSERT INTO program_assignments (program_id, client_id, start_date)
VALUES ($1, $2, $3)
ON CONFLICT (program_id, client_id) DO NOTHING
RETURNING *;

-- name: GetProgramAssignment :one
SELECT * FROM program_assignments WHERE id = $1;

-- name: ListProgramAssignmentsByClient :many
SELECT pa.*, p.name as program_name, p.is_template
FROM program_assignments pa
JOIN programs p ON p.id = pa.program_id
WHERE pa.client_id = $1
ORDER BY pa.start_date DESC;

-- name: ListProgramAssignmentsByPT :many
SELECT pa.*, p.name as program_name, c.full_name as client_name
FROM program_assignments pa
JOIN programs p ON p.id = pa.program_id
JOIN clients c ON c.id = pa.client_id
WHERE p.author_pt_id = $1
ORDER BY pa.start_date DESC;

-- name: InsertSessionAdjustment :one
INSERT INTO session_adjustments (assignment_id, changes)
VALUES ($1, $2) 
RETURNING *;

-- name: ListSessionAdjustments :many
SELECT * FROM session_adjustments 
WHERE assignment_id = $1 
ORDER BY adjusted_at DESC;

-- name: InsertAdherence :one
INSERT INTO adherence_logs (assignment_id, exercise_id, session_date, planned, completed, completed_flag)
VALUES ($1, $2, $3, $4, $5, $6) 
RETURNING *;

-- name: ListAdherenceByAssignment :many
SELECT * FROM adherence_logs 
WHERE assignment_id = $1 
ORDER BY session_date DESC;

-- name: GetAdherenceStats :one
SELECT 
    COUNT(*) as total_sessions,
    COUNT(CASE WHEN completed_flag = true THEN 1 END) as completed_sessions,
    ROUND(
        (COUNT(CASE WHEN completed_flag = true THEN 1 END) * 100.0 / COUNT(*)), 2
    ) as adherence_percentage
FROM adherence_logs 
WHERE assignment_id = $1;