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

type MeasurementService struct {
	queries *repo.Queries
	db      *sql.DB
}

func NewMeasurementService(queries *repo.Queries, db *sql.DB) *MeasurementService {
	return &MeasurementService{
		queries: queries,
		db:      db,
	}
}

type CreateMeasurementRequest struct {
	TakenAt  time.Time `json:"taken_at" validate:"required"`
	Category string    `json:"category" validate:"required,oneof=Body Strength Endurance Custom"`
	Name     string    `json:"name" validate:"required,min=1,max=50"`
	Value    float64   `json:"value" validate:"required"`
	Unit     string    `json:"unit" validate:"required,min=1,max=16"`
}

func (s *MeasurementService) CreateMeasurement(ctx context.Context, clientID uuid.UUID, req CreateMeasurementRequest) (*domain.Measurement, error) {
	measurement, err := s.queries.CreateMeasurement(ctx, repo.CreateMeasurementParams{
		ClientID: clientID,
		TakenAt:  req.TakenAt,
		Category: req.Category,
		Name:     req.Name,
		Value:    fmt.Sprintf("%.3f", req.Value),
		Unit:     req.Unit,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to create measurement: %w", err)
	}

	return &domain.Measurement{
		ID:       measurement.ID,
		ClientID: measurement.ClientID,
		TakenAt:  measurement.TakenAt,
		Category: measurement.Category,
		Name:     measurement.Name,
		Value:    req.Value,
		Unit:     measurement.Unit,
	}, nil
}

func (s *MeasurementService) ListMeasurementsByClient(ctx context.Context, clientID uuid.UUID) ([]*domain.Measurement, error) {
	measurements, err := s.queries.ListMeasurementsByClient(ctx, clientID)
	if err != nil {
		return nil, fmt.Errorf("failed to list measurements: %w", err)
	}

	result := make([]*domain.Measurement, len(measurements))
	for i, m := range measurements {
		value := 0.0
		if valueStr := m.Value; valueStr != "" {
			if parsedValue, parseErr := parseFloat(valueStr); parseErr == nil {
				value = parsedValue
			}
		}

		result[i] = &domain.Measurement{
			ID:       m.ID,
			ClientID: m.ClientID,
			TakenAt:  m.TakenAt,
			Category: m.Category,
			Name:     m.Name,
			Value:    value,
			Unit:     m.Unit,
		}
	}

	return result, nil
}

func (s *MeasurementService) DeleteMeasurement(ctx context.Context, measurementID uuid.UUID) error {
	err := s.queries.DeleteMeasurement(ctx, measurementID)
	if err != nil {
		return fmt.Errorf("failed to delete measurement: %w", err)
	}
	return nil
}

func parseFloat(s string) (float64, error) {
	// Simple float parsing - in production, you might want more robust parsing
	var f float64
	_, err := fmt.Sscanf(s, "%f", &f)
	return f, err
}