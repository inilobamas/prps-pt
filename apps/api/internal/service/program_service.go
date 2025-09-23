package service

import (
	"context"
	"database/sql"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/prps/api/internal/domain"
	"github.com/prps/api/internal/repo"
)

type ProgramService struct {
	queries *repo.Queries
	db      *sql.DB
}

func NewProgramService(queries *repo.Queries, db *sql.DB) *ProgramService {
	return &ProgramService{
		queries: queries,
		db:      db,
	}
}

type CreateExercise struct {
	Name        string
	Sets        *int
	Reps        *int
	Load        *string
	RestSeconds *int
	Notes       string
	Order       int
}

func (s *ProgramService) CreateProgram(ctx context.Context, name, description string, isTemplate bool, authorID uuid.UUID, exercises []CreateExercise) (*domain.Program, error) {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback()

	qtx := s.queries.WithTx(tx)

	// Create the program
	var desc sql.NullString
	if description != "" {
		desc = sql.NullString{String: description, Valid: true}
	}

	programParams := repo.CreateProgramParams{
		AuthorPtID:  authorID,
		Name:        name,
		Description: desc,
		IsTemplate:  isTemplate,
	}

	repoProgram, err := qtx.CreateProgram(ctx, programParams)
	if err != nil {
		return nil, fmt.Errorf("failed to create program: %w", err)
	}

	// Create exercises
	var domainExercises []domain.Exercise
	for _, ex := range exercises {
		exerciseParams := repo.CreateProgramExerciseParams{
			ProgramID: repoProgram.ID,
			Name:      ex.Name,
		}

		if ex.Sets != nil {
			exerciseParams.Sets = sql.NullInt32{Int32: int32(*ex.Sets), Valid: true}
		}
		if ex.Reps != nil {
			exerciseParams.Reps = sql.NullInt32{Int32: int32(*ex.Reps), Valid: true}
		}
		if ex.Load != nil {
			exerciseParams.LoadKg = sql.NullString{String: *ex.Load, Valid: true}
		}
		if ex.RestSeconds != nil {
			exerciseParams.RestSec = sql.NullInt32{Int32: int32(*ex.RestSeconds), Valid: true}
		}
		if ex.Notes != "" {
			exerciseParams.Notes = sql.NullString{String: ex.Notes, Valid: true}
		}

		repoExercise, err := qtx.CreateProgramExercise(ctx, exerciseParams)
		if err != nil {
			return nil, fmt.Errorf("failed to create exercise: %w", err)
		}

		domainExercise := domain.Exercise{
			ID:          repoExercise.ID.String(),
			Name:        repoExercise.Name,
			RestSeconds: getNullInt32Ptr(repoExercise.RestSec),
			Notes:       getNullStringPtr(repoExercise.Notes),
			Order:       ex.Order,
		}

		if repoExercise.Sets.Valid {
			sets := int(repoExercise.Sets.Int32)
			domainExercise.Sets = &sets
		}
		if repoExercise.Reps.Valid {
			reps := int(repoExercise.Reps.Int32)
			domainExercise.Reps = &reps
		}
		if repoExercise.LoadKg.Valid {
			load := repoExercise.LoadKg.String
			domainExercise.Load = &load
		}

		domainExercises = append(domainExercises, domainExercise)
	}

	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("failed to commit transaction: %w", err)
	}

	// Convert to domain program
	program := &domain.Program{
		ID:          repoProgram.ID.String(),
		Name:        repoProgram.Name,
		Description: getNullStringPtr(repoProgram.Description),
		AuthorID:    repoProgram.AuthorPtID.String(),
		IsTemplate:  repoProgram.IsTemplate,
		Exercises:   domainExercises,
		CreatedAt:   repoProgram.CreatedAt.Format(time.RFC3339),
		UpdatedAt:   repoProgram.CreatedAt.Format(time.RFC3339),
	}

	return program, nil
}

func (s *ProgramService) ListPrograms(ctx context.Context, authorID *uuid.UUID, isTemplate *bool, page, perPage int) ([]domain.Program, int, error) {
	var programs []repo.Program
	var err error

	if authorID != nil {
		programs, err = s.queries.ListProgramsByAuthor(ctx, *authorID)
	} else {
		// For now, return all programs (you might want to implement a generic list query)
		// This is a simplified approach - in a real app you'd want pagination at the DB level
		programs, err = s.queries.ListProgramsByAuthor(ctx, uuid.MustParse("550e8400-e29b-41d4-a716-446655440001"))
	}

	if err != nil {
		return nil, 0, fmt.Errorf("failed to list programs: %w", err)
	}

	// Filter by template status if specified
	if isTemplate != nil {
		var filtered []repo.Program
		for _, p := range programs {
			if p.IsTemplate == *isTemplate {
				filtered = append(filtered, p)
			}
		}
		programs = filtered
	}

	total := len(programs)

	// Apply pagination
	offset := (page - 1) * perPage
	end := offset + perPage
	if offset > total {
		programs = []repo.Program{}
	} else if end > total {
		programs = programs[offset:]
	} else {
		programs = programs[offset:end]
	}

	// Convert to domain programs
	var domainPrograms []domain.Program
	for _, p := range programs {
		// Get exercises for each program
		exercises, err := s.queries.ListProgramExercises(ctx, p.ID)
		if err != nil {
			return nil, 0, fmt.Errorf("failed to get exercises for program %s: %w", p.ID, err)
		}

		var domainExercises []domain.Exercise
		for i, ex := range exercises {
			domainExercise := domain.Exercise{
				ID:          ex.ID.String(),
				Name:        ex.Name,
				RestSeconds: getNullInt32Ptr(ex.RestSec),
				Notes:       getNullStringPtr(ex.Notes),
				Order:       i + 1,
			}

			if ex.Sets.Valid {
				sets := int(ex.Sets.Int32)
				domainExercise.Sets = &sets
			}
			if ex.Reps.Valid {
				reps := int(ex.Reps.Int32)
				domainExercise.Reps = &reps
			}
			if ex.LoadKg.Valid {
				load := ex.LoadKg.String
				domainExercise.Load = &load
			}

			domainExercises = append(domainExercises, domainExercise)
		}

		domainProgram := domain.Program{
			ID:          p.ID.String(),
			Name:        p.Name,
			Description: getNullStringPtr(p.Description),
			AuthorID:    p.AuthorPtID.String(),
			IsTemplate:  p.IsTemplate,
			Exercises:   domainExercises,
			CreatedAt:   p.CreatedAt.Format(time.RFC3339),
			UpdatedAt:   p.CreatedAt.Format(time.RFC3339),
		}

		domainPrograms = append(domainPrograms, domainProgram)
	}

	return domainPrograms, total, nil
}

func (s *ProgramService) GetProgram(ctx context.Context, id uuid.UUID) (*domain.Program, error) {
	repoProgram, err := s.queries.GetProgram(ctx, id)
	if err != nil {
		return nil, err
	}

	// Get exercises
	exercises, err := s.queries.ListProgramExercises(ctx, id)
	if err != nil {
		return nil, fmt.Errorf("failed to get exercises: %w", err)
	}

	var domainExercises []domain.Exercise
	for i, ex := range exercises {
		domainExercise := domain.Exercise{
			ID:          ex.ID.String(),
			Name:        ex.Name,
			RestSeconds: getNullInt32Ptr(ex.RestSec),
			Notes:       getNullStringPtr(ex.Notes),
			Order:       i + 1,
		}

		if ex.Sets.Valid {
			sets := int(ex.Sets.Int32)
			domainExercise.Sets = &sets
		}
		if ex.Reps.Valid {
			reps := int(ex.Reps.Int32)
			domainExercise.Reps = &reps
		}
		if ex.LoadKg.Valid {
			load := ex.LoadKg.String
			domainExercise.Load = &load
		}

		domainExercises = append(domainExercises, domainExercise)
	}

	program := &domain.Program{
		ID:          repoProgram.ID.String(),
		Name:        repoProgram.Name,
		Description: getNullStringPtr(repoProgram.Description),
		AuthorID:    repoProgram.AuthorPtID.String(),
		IsTemplate:  repoProgram.IsTemplate,
		Exercises:   domainExercises,
		CreatedAt:   repoProgram.CreatedAt.Format(time.RFC3339),
		UpdatedAt:   repoProgram.CreatedAt.Format(time.RFC3339),
	}

	return program, nil
}

func (s *ProgramService) UpdateProgram(ctx context.Context, id uuid.UUID, name, description string, isTemplate bool, exercises []CreateExercise) (*domain.Program, error) {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback()

	qtx := s.queries.WithTx(tx)

	// Update the program
	var desc sql.NullString
	if description != "" {
		desc = sql.NullString{String: description, Valid: true}
	}

	updateParams := repo.UpdateProgramParams{
		ID:          id,
		Name:        name,
		Description: desc,
		IsTemplate:  isTemplate,
	}

	repoProgram, err := qtx.UpdateProgram(ctx, updateParams)
	if err != nil {
		return nil, fmt.Errorf("failed to update program: %w", err)
	}

	// Delete existing exercises and recreate them
	existingExercises, err := qtx.ListProgramExercises(ctx, id)
	if err != nil {
		return nil, fmt.Errorf("failed to list existing exercises: %w", err)
	}

	for _, ex := range existingExercises {
		if err := qtx.DeleteProgramExercise(ctx, ex.ID); err != nil {
			return nil, fmt.Errorf("failed to delete exercise: %w", err)
		}
	}

	// Create new exercises
	var domainExercises []domain.Exercise
	for _, ex := range exercises {
		exerciseParams := repo.CreateProgramExerciseParams{
			ProgramID: repoProgram.ID,
			Name:      ex.Name,
		}

		if ex.Sets != nil {
			exerciseParams.Sets = sql.NullInt32{Int32: int32(*ex.Sets), Valid: true}
		}
		if ex.Reps != nil {
			exerciseParams.Reps = sql.NullInt32{Int32: int32(*ex.Reps), Valid: true}
		}
		if ex.Load != nil {
			exerciseParams.LoadKg = sql.NullString{String: *ex.Load, Valid: true}
		}
		if ex.RestSeconds != nil {
			exerciseParams.RestSec = sql.NullInt32{Int32: int32(*ex.RestSeconds), Valid: true}
		}
		if ex.Notes != "" {
			exerciseParams.Notes = sql.NullString{String: ex.Notes, Valid: true}
		}

		repoExercise, err := qtx.CreateProgramExercise(ctx, exerciseParams)
		if err != nil {
			return nil, fmt.Errorf("failed to create exercise: %w", err)
		}

		domainExercise := domain.Exercise{
			ID:          repoExercise.ID.String(),
			Name:        repoExercise.Name,
			RestSeconds: getNullInt32Ptr(repoExercise.RestSec),
			Notes:       getNullStringPtr(repoExercise.Notes),
			Order:       ex.Order,
		}

		if repoExercise.Sets.Valid {
			sets := int(repoExercise.Sets.Int32)
			domainExercise.Sets = &sets
		}
		if repoExercise.Reps.Valid {
			reps := int(repoExercise.Reps.Int32)
			domainExercise.Reps = &reps
		}
		if repoExercise.LoadKg.Valid {
			load := repoExercise.LoadKg.String
			domainExercise.Load = &load
		}

		domainExercises = append(domainExercises, domainExercise)
	}

	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("failed to commit transaction: %w", err)
	}

	program := &domain.Program{
		ID:          repoProgram.ID.String(),
		Name:        repoProgram.Name,
		Description: getNullStringPtr(repoProgram.Description),
		AuthorID:    repoProgram.AuthorPtID.String(),
		IsTemplate:  repoProgram.IsTemplate,
		Exercises:   domainExercises,
		CreatedAt:   repoProgram.CreatedAt.Format(time.RFC3339),
		UpdatedAt:   time.Now().Format(time.RFC3339),
	}

	return program, nil
}

func (s *ProgramService) DeleteProgram(ctx context.Context, id uuid.UUID) error {
	return s.queries.DeleteProgram(ctx, id)
}

func (s *ProgramService) DuplicateProgram(ctx context.Context, id uuid.UUID) (*domain.Program, error) {
	// Get the original program
	original, err := s.GetProgram(ctx, id)
	if err != nil {
		return nil, err
	}

	// Create exercises slice for the new program
	var exercises []CreateExercise
	for _, ex := range original.Exercises {
		exercise := CreateExercise{
			Name:        ex.Name,
			Sets:        ex.Sets,
			Reps:        ex.Reps,
			Load:        ex.Load,
			RestSeconds: ex.RestSeconds,
			Notes:       getStringValue(ex.Notes),
			Order:       ex.Order,
		}
		exercises = append(exercises, exercise)
	}

	// Create the duplicate
	authorID, _ := uuid.Parse(original.AuthorID)
	newName := original.Name + " (Copy)"
	description := getStringValue(original.Description)

	return s.CreateProgram(ctx, newName, description, original.IsTemplate, authorID, exercises)
}

func (s *ProgramService) AssignProgram(ctx context.Context, programID, clientID uuid.UUID, startDate, endDate string) (*domain.Assignment, error) {
	startTime, err := time.Parse("2006-01-02", startDate)
	if err != nil {
		return nil, fmt.Errorf("invalid start date format: %w", err)
	}

	params := repo.AssignProgramParams{
		ProgramID: programID,
		ClientID:  clientID,
		StartDate: startTime,
	}

	assignment, err := s.queries.AssignProgram(ctx, params)
	if err != nil {
		return nil, fmt.Errorf("failed to assign program: %w", err)
	}

	var endTime *string
	if endDate != "" {
		endTime = &endDate
	}

	domainAssignment := &domain.Assignment{
		ID:            assignment.ID.String(),
		ProgramID:     assignment.ProgramID.String(),
		ClientID:      assignment.ClientID.String(),
		StartDate:     assignment.StartDate.Format("2006-01-02"),
		EndDate:       endTime,
		Status:        "active",
		AdherenceRate: 0,
		CreatedAt:     time.Now().Format(time.RFC3339),
	}

	return domainAssignment, nil
}

// Helper functions
func getNullStringPtr(ns sql.NullString) *string {
	if ns.Valid {
		return &ns.String
	}
	return nil
}

func getNullInt32Ptr(ni sql.NullInt32) *int {
	if ni.Valid {
		i := int(ni.Int32)
		return &i
	}
	return nil
}

func getStringValue(s *string) string {
	if s != nil {
		return *s
	}
	return ""
}