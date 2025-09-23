package service

import (
	"context"
	"database/sql"
	"fmt"
	"strconv"
	"time"

	"github.com/google/uuid"
	"github.com/prps/api/internal/domain"
	"github.com/prps/api/internal/repo"
)

type ClientService struct {
	queries *repo.Queries
	db      *sql.DB
}

func NewClientService(queries *repo.Queries, db *sql.DB) *ClientService {
	return &ClientService{
		queries: queries,
		db:      db,
	}
}

type CreateClientRequest struct {
	FullName string   `json:"full_name" validate:"required,min=1,max=100"`
	Age      *int     `json:"age,omitempty" validate:"omitempty,min=10"`
	Gender   *string  `json:"gender,omitempty" validate:"omitempty,max=16"`
	HeightCm *float64 `json:"height_cm,omitempty" validate:"omitempty,min=0"`
}

type UpdateClientRequest struct {
	FullName string   `json:"full_name" validate:"required,min=1,max=100"`
	Age      *int     `json:"age,omitempty" validate:"omitempty,min=10"`
	Gender   *string  `json:"gender,omitempty" validate:"omitempty,max=16"`
	HeightCm *float64 `json:"height_cm,omitempty" validate:"omitempty,min=0"`
}

func (s *ClientService) CreateClient(ctx context.Context, req CreateClientRequest) (*domain.Client, error) {
	var age sql.NullInt32
	if req.Age != nil {
		age = sql.NullInt32{Int32: int32(*req.Age), Valid: true}
	}

	var gender sql.NullString
	if req.Gender != nil {
		gender = sql.NullString{String: *req.Gender, Valid: true}
	}

	var heightCm sql.NullString
	if req.HeightCm != nil {
		heightCm = sql.NullString{String: fmt.Sprintf("%.2f", *req.HeightCm), Valid: true}
	}

	client, err := s.queries.CreateClient(ctx, repo.CreateClientParams{
		FullName: req.FullName,
		Age:      age,
		Gender:   gender,
		HeightCm: heightCm,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to create client: %w", err)
	}

	return &domain.Client{
		ID:        client.ID,
		UserID:    convertNullUUID(client.UserID),
		FullName:  client.FullName,
		Age:       convertNullInt32(client.Age),
		Gender:    convertNullString(client.Gender),
		HeightCm:  convertNullStringToFloat64(client.HeightCm),
		CreatedAt: client.CreatedAt,
		UpdatedAt: client.UpdatedAt,
	}, nil
}

func (s *ClientService) GetClient(ctx context.Context, id uuid.UUID) (*domain.Client, error) {
	client, err := s.queries.GetClient(ctx, id)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("client not found")
		}
		return nil, fmt.Errorf("failed to get client: %w", err)
	}

	return &domain.Client{
		ID:        client.ID,
		UserID:    convertNullUUID(client.UserID),
		FullName:  client.FullName,
		Age:       convertNullInt32(client.Age),
		Gender:    convertNullString(client.Gender),
		HeightCm:  convertNullStringToFloat64(client.HeightCm),
		CreatedAt: client.CreatedAt,
		UpdatedAt: client.UpdatedAt,
	}, nil
}

func (s *ClientService) UpdateClient(ctx context.Context, id uuid.UUID, req UpdateClientRequest) (*domain.Client, error) {
	var age sql.NullInt32
	if req.Age != nil {
		age = sql.NullInt32{Int32: int32(*req.Age), Valid: true}
	}

	var gender sql.NullString
	if req.Gender != nil {
		gender = sql.NullString{String: *req.Gender, Valid: true}
	}

	var heightCm sql.NullString
	if req.HeightCm != nil {
		heightCm = sql.NullString{String: fmt.Sprintf("%.2f", *req.HeightCm), Valid: true}
	}

	client, err := s.queries.UpdateClient(ctx, repo.UpdateClientParams{
		ID:       id,
		FullName: req.FullName,
		Age:      age,
		Gender:   gender,
		HeightCm: heightCm,
	})
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("client not found")
		}
		return nil, fmt.Errorf("failed to update client: %w", err)
	}

	return &domain.Client{
		ID:        client.ID,
		UserID:    convertNullUUID(client.UserID),
		FullName:  client.FullName,
		Age:       convertNullInt32(client.Age),
		Gender:    convertNullString(client.Gender),
		HeightCm:  convertNullStringToFloat64(client.HeightCm),
		CreatedAt: client.CreatedAt,
		UpdatedAt: client.UpdatedAt,
	}, nil
}

func (s *ClientService) DeleteClient(ctx context.Context, id uuid.UUID) error {
	err := s.queries.DeleteClient(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to delete client: %w", err)
	}
	return nil
}

func (s *ClientService) ListClients(ctx context.Context, page, perPage int) ([]*domain.Client, *domain.PaginationInfo, error) {
	if page < 1 {
		page = 1
	}
	if perPage < 1 || perPage > 100 {
		perPage = 10
	}

	offset := (page - 1) * perPage

	clients, err := s.queries.ListClients(ctx, repo.ListClientsParams{
		Limit:  int32(perPage),
		Offset: int32(offset),
	})
	if err != nil {
		return nil, nil, fmt.Errorf("failed to list clients: %w", err)
	}

	totalCount, err := s.queries.CountClients(ctx)
	if err != nil {
		return nil, nil, fmt.Errorf("failed to count clients: %w", err)
	}

	result := make([]*domain.Client, len(clients))
	for i, client := range clients {
		result[i] = &domain.Client{
			ID:              client.ID,
			UserID:          convertNullUUID(client.UserID),
			FullName:        client.FullName,
			Age:             convertNullInt32(client.Age),
			Gender:          convertNullString(client.Gender),
			HeightCm:        convertNullStringToFloat64(client.HeightCm),
			CreatedAt:       client.CreatedAt,
			UpdatedAt:       client.UpdatedAt,
			LastMeasurement: convertInterfaceToTime(client.LastMeasurementAt),
		}
	}

	totalPages := int(totalCount) / perPage
	if int(totalCount)%perPage > 0 {
		totalPages++
	}

	pagination := &domain.PaginationInfo{
		CurrentCount: len(result),
		CurrentPage:  page,
		PerPage:      perPage,
		TotalPages:   totalPages,
		TotalItems:   int(totalCount),
	}

	return result, pagination, nil
}

// Helper functions for converting nullable types
func convertNullUUID(nu uuid.NullUUID) *uuid.UUID {
	if nu.Valid {
		return &nu.UUID
	}
	return nil
}

func convertNullInt32(ni sql.NullInt32) *int {
	if ni.Valid {
		i := int(ni.Int32)
		return &i
	}
	return nil
}

func convertNullString(ns sql.NullString) *string {
	if ns.Valid {
		return &ns.String
	}
	return nil
}

func convertNullStringToFloat64(ns sql.NullString) *float64 {
	if ns.Valid {
		if f, err := strconv.ParseFloat(ns.String, 64); err == nil {
			return &f
		}
	}
	return nil
}

func convertNullTime(nt sql.NullTime) *time.Time {
	if nt.Valid {
		return &nt.Time
	}
	return nil
}

func convertInterfaceToTime(i interface{}) *time.Time {
	if i == nil {
		return nil
	}
	if t, ok := i.(time.Time); ok {
		return &t
	}
	return nil
}