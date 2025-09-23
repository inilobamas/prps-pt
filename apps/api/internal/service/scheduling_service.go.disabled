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

type SchedulingService struct {
	queries *repo.Queries
	db      *sql.DB
}

func NewSchedulingService(queries *repo.Queries, db *sql.DB) *SchedulingService {
	return &SchedulingService{
		queries: queries,
		db:      db,
	}
}

// Availability request types
type CreateAvailabilityRequest struct {
	PTID        uuid.UUID `json:"pt_id" validate:"required"`
	Weekday     int       `json:"weekday" validate:"required,min=0,max=6"`
	StartTime   string    `json:"start_time" validate:"required"`
	EndTime     string    `json:"end_time" validate:"required"`
	Location    *string   `json:"location,omitempty" validate:"omitempty,max=120"`
	SessionType *string   `json:"session_type,omitempty" validate:"omitempty,max=24"`
}

type UpdateAvailabilityRequest struct {
	Weekday     int     `json:"weekday" validate:"required,min=0,max=6"`
	StartTime   string  `json:"start_time" validate:"required"`
	EndTime     string  `json:"end_time" validate:"required"`
	Location    *string `json:"location,omitempty" validate:"omitempty,max=120"`
	SessionType *string `json:"session_type,omitempty" validate:"omitempty,max=24"`
}

// Booking request types
type CreateBookingRequest struct {
	PTID        uuid.UUID              `json:"pt_id" validate:"required"`
	ClientID    *uuid.UUID             `json:"client_id,omitempty"`
	Status      *domain.BookingStatus  `json:"status,omitempty"`
	StartAt     time.Time              `json:"start_at" validate:"required"`
	EndAt       time.Time              `json:"end_at" validate:"required"`
	Location    *string                `json:"location,omitempty" validate:"omitempty,max=120"`
	SessionType *string                `json:"session_type,omitempty" validate:"omitempty,max=24"`
}

type UpdateBookingStatusRequest struct {
	Status domain.BookingStatus `json:"status" validate:"required"`
}

// Availability methods
func (s *SchedulingService) CreateAvailability(ctx context.Context, req CreateAvailabilityRequest) (*domain.Availability, error) {
	availability, err := s.queries.CreateAvailability(ctx, repo.CreateAvailabilityParams{
		PtID:        req.PTID,
		Weekday:     int32(req.Weekday),
		StartTime:   req.StartTime,
		EndTime:     req.EndTime,
		Location:    req.Location,
		SessionType: req.SessionType,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to create availability: %w", err)
	}

	return &domain.Availability{
		ID:          availability.ID,
		PTID:        availability.PtID,
		Weekday:     int(availability.Weekday),
		StartTime:   availability.StartTime,
		EndTime:     availability.EndTime,
		Location:    availability.Location,
		SessionType: availability.SessionType,
		CreatedAt:   availability.CreatedAt,
	}, nil
}

func (s *SchedulingService) ListAvailabilityByPT(ctx context.Context, ptID uuid.UUID) ([]domain.Availability, error) {
	availabilities, err := s.queries.ListAvailabilityByPT(ctx, ptID)
	if err != nil {
		return nil, fmt.Errorf("failed to list availability: %w", err)
	}

	result := make([]domain.Availability, len(availabilities))
	for i, av := range availabilities {
		result[i] = domain.Availability{
			ID:          av.ID,
			PTID:        av.PtID,
			Weekday:     int(av.Weekday),
			StartTime:   av.StartTime,
			EndTime:     av.EndTime,
			Location:    av.Location,
			SessionType: av.SessionType,
			CreatedAt:   av.CreatedAt,
		}
	}

	return result, nil
}

func (s *SchedulingService) GetAvailability(ctx context.Context, id uuid.UUID) (*domain.Availability, error) {
	availability, err := s.queries.GetAvailability(ctx, id)
	if err != nil {
		return nil, fmt.Errorf("failed to get availability: %w", err)
	}

	return &domain.Availability{
		ID:          availability.ID,
		PTID:        availability.PtID,
		Weekday:     int(availability.Weekday),
		StartTime:   availability.StartTime,
		EndTime:     availability.EndTime,
		Location:    availability.Location,
		SessionType: availability.SessionType,
		CreatedAt:   availability.CreatedAt,
	}, nil
}

func (s *SchedulingService) UpdateAvailability(ctx context.Context, id uuid.UUID, req UpdateAvailabilityRequest) (*domain.Availability, error) {
	availability, err := s.queries.UpdateAvailability(ctx, repo.UpdateAvailabilityParams{
		ID:          id,
		Weekday:     int32(req.Weekday),
		StartTime:   req.StartTime,
		EndTime:     req.EndTime,
		Location:    req.Location,
		SessionType: req.SessionType,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to update availability: %w", err)
	}

	return &domain.Availability{
		ID:          availability.ID,
		PTID:        availability.PtID,
		Weekday:     int(availability.Weekday),
		StartTime:   availability.StartTime,
		EndTime:     availability.EndTime,
		Location:    availability.Location,
		SessionType: availability.SessionType,
		CreatedAt:   availability.CreatedAt,
	}, nil
}

func (s *SchedulingService) DeleteAvailability(ctx context.Context, id uuid.UUID) error {
	err := s.queries.DeleteAvailability(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to delete availability: %w", err)
	}
	return nil
}

// Booking methods
func (s *SchedulingService) CreateBooking(ctx context.Context, req CreateBookingRequest) (*domain.Booking, error) {
	// Check for conflicts before creating
	conflicts, err := s.queries.CheckBookingConflict(ctx, repo.CheckBookingConflictParams{
		PtID:    req.PTID,
		StartAt: req.StartAt,
		EndAt:   req.EndAt,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to check booking conflicts: %w", err)
	}

	if len(conflicts) > 0 {
		return nil, fmt.Errorf("booking conflicts with existing booking")
	}

	status := domain.BookingStatusPending
	if req.Status != nil {
		status = *req.Status
	}

	booking, err := s.queries.CreateBooking(ctx, repo.CreateBookingParams{
		PtID:        req.PTID,
		ClientID:    req.ClientID,
		Status:      string(status),
		StartAt:     req.StartAt,
		EndAt:       req.EndAt,
		Location:    req.Location,
		SessionType: req.SessionType,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to create booking: %w", err)
	}

	return &domain.Booking{
		ID:          booking.ID,
		PTID:        booking.PtID,
		ClientID:    booking.ClientID,
		Status:      domain.BookingStatus(booking.Status),
		StartAt:     booking.StartAt,
		EndAt:       booking.EndAt,
		Location:    booking.Location,
		SessionType: booking.SessionType,
		CreatedAt:   booking.CreatedAt,
	}, nil
}

func (s *SchedulingService) GetBooking(ctx context.Context, id uuid.UUID) (*domain.Booking, error) {
	booking, err := s.queries.GetBooking(ctx, id)
	if err != nil {
		return nil, fmt.Errorf("failed to get booking: %w", err)
	}

	return &domain.Booking{
		ID:          booking.ID,
		PTID:        booking.PtID,
		ClientID:    booking.ClientID,
		Status:      domain.BookingStatus(booking.Status),
		StartAt:     booking.StartAt,
		EndAt:       booking.EndAt,
		Location:    booking.Location,
		SessionType: booking.SessionType,
		CreatedAt:   booking.CreatedAt,
	}, nil
}

func (s *SchedulingService) ListBookingsByPT(ctx context.Context, ptID uuid.UUID) ([]domain.Booking, error) {
	bookings, err := s.queries.ListBookingsByPT(ctx, ptID)
	if err != nil {
		return nil, fmt.Errorf("failed to list bookings by PT: %w", err)
	}

	result := make([]domain.Booking, len(bookings))
	for i, b := range bookings {
		result[i] = domain.Booking{
			ID:          b.ID,
			PTID:        b.PtID,
			ClientID:    b.ClientID,
			Status:      domain.BookingStatus(b.Status),
			StartAt:     b.StartAt,
			EndAt:       b.EndAt,
			Location:    b.Location,
			SessionType: b.SessionType,
			CreatedAt:   b.CreatedAt,
		}
	}

	return result, nil
}

func (s *SchedulingService) ListBookingsByClient(ctx context.Context, clientID uuid.UUID) ([]domain.Booking, error) {
	bookings, err := s.queries.ListBookingsByClient(ctx, clientID)
	if err != nil {
		return nil, fmt.Errorf("failed to list bookings by client: %w", err)
	}

	result := make([]domain.Booking, len(bookings))
	for i, b := range bookings {
		result[i] = domain.Booking{
			ID:          b.ID,
			PTID:        b.PtID,
			ClientID:    b.ClientID,
			Status:      domain.BookingStatus(b.Status),
			StartAt:     b.StartAt,
			EndAt:       b.EndAt,
			Location:    b.Location,
			SessionType: b.SessionType,
			CreatedAt:   b.CreatedAt,
		}
	}

	return result, nil
}

func (s *SchedulingService) ListBookingsByDateRange(ctx context.Context, startDate, endDate time.Time) ([]domain.Booking, error) {
	bookings, err := s.queries.ListBookingsByDateRange(ctx, repo.ListBookingsByDateRangeParams{
		StartAt:   startDate,
		StartAt_2: endDate,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to list bookings by date range: %w", err)
	}

	result := make([]domain.Booking, len(bookings))
	for i, b := range bookings {
		result[i] = domain.Booking{
			ID:          b.ID,
			PTID:        b.PtID,
			ClientID:    b.ClientID,
			Status:      domain.BookingStatus(b.Status),
			StartAt:     b.StartAt,
			EndAt:       b.EndAt,
			Location:    b.Location,
			SessionType: b.SessionType,
			CreatedAt:   b.CreatedAt,
		}
	}

	return result, nil
}

func (s *SchedulingService) UpdateBookingStatus(ctx context.Context, id uuid.UUID, req UpdateBookingStatusRequest) (*domain.Booking, error) {
	booking, err := s.queries.UpdateBookingStatus(ctx, repo.UpdateBookingStatusParams{
		ID:     id,
		Status: string(req.Status),
	})
	if err != nil {
		return nil, fmt.Errorf("failed to update booking status: %w", err)
	}

	return &domain.Booking{
		ID:          booking.ID,
		PTID:        booking.PtID,
		ClientID:    booking.ClientID,
		Status:      domain.BookingStatus(booking.Status),
		StartAt:     booking.StartAt,
		EndAt:       booking.EndAt,
		Location:    booking.Location,
		SessionType: booking.SessionType,
		CreatedAt:   booking.CreatedAt,
	}, nil
}