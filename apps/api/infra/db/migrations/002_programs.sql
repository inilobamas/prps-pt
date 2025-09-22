-- +goose Up
-- Create programs table
CREATE TABLE programs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_pt_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(300),
  duration_weeks INT,
  is_template BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create program_exercises table
CREATE TABLE program_exercises (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  name VARCHAR(80) NOT NULL,
  sets INT,
  reps INT,
  load_kg NUMERIC(10,2),
  rest_sec INT,
  notes VARCHAR(200)
);

-- Create program_assignments table
CREATE TABLE program_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  UNIQUE (program_id, client_id)
);

-- Create session_adjustments table
CREATE TABLE session_adjustments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID NOT NULL REFERENCES program_assignments(id) ON DELETE CASCADE,
  adjusted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  changes JSONB NOT NULL
);

-- Create adherence_logs table
CREATE TABLE adherence_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID NOT NULL REFERENCES program_assignments(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES program_exercises(id) ON DELETE CASCADE,
  session_date DATE NOT NULL,
  planned JSONB NOT NULL,
  completed JSONB,
  completed_flag BOOLEAN NOT NULL DEFAULT FALSE
);

-- Create indexes for better performance
CREATE INDEX idx_programs_author_pt_id ON programs(author_pt_id);
CREATE INDEX idx_program_exercises_program_id ON program_exercises(program_id);
CREATE INDEX idx_program_assignments_program_id ON program_assignments(program_id);
CREATE INDEX idx_program_assignments_client_id ON program_assignments(client_id);
CREATE INDEX idx_session_adjustments_assignment_id ON session_adjustments(assignment_id);
CREATE INDEX idx_adherence_logs_assignment_id ON adherence_logs(assignment_id);
CREATE INDEX idx_adherence_logs_exercise_id ON adherence_logs(exercise_id);

-- +goose Down
DROP INDEX IF EXISTS idx_adherence_logs_exercise_id;
DROP INDEX IF EXISTS idx_adherence_logs_assignment_id;
DROP INDEX IF EXISTS idx_session_adjustments_assignment_id;
DROP INDEX IF EXISTS idx_program_assignments_client_id;
DROP INDEX IF EXISTS idx_program_assignments_program_id;
DROP INDEX IF EXISTS idx_program_exercises_program_id;
DROP INDEX IF EXISTS idx_programs_author_pt_id;

DROP TABLE IF EXISTS adherence_logs;
DROP TABLE IF EXISTS session_adjustments;
DROP TABLE IF EXISTS program_assignments;
DROP TABLE IF EXISTS program_exercises;
DROP TABLE IF EXISTS programs;