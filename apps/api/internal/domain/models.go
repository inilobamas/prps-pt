package domain

import (
	"database/sql/driver"
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

type APIResponse struct {
	Message string      `json:"msg"`
	Data    interface{} `json:"data,omitempty"`
	Error   *APIError   `json:"error,omitempty"`
}

type APIError struct {
	Code    string      `json:"code"`
	Message string      `json:"message"`
	Details interface{} `json:"details,omitempty"`
}

type PaginatedResponse struct {
	Message string      `json:"msg"`
	Data    interface{} `json:"data"`
	Meta    *Pagination `json:"meta"`
}

type Pagination struct {
	Pagination PaginationInfo `json:"pagination"`
}

type PaginationInfo struct {
	CurrentCount int `json:"current_count"`
	CurrentPage  int `json:"current_page"`
	PerPage      int `json:"per_page"`
	TotalPages   int `json:"total_pages"`
	TotalItems   int `json:"total_items"`
}

type Client struct {
	ID               uuid.UUID  `json:"id" db:"id"`
	UserID           *uuid.UUID `json:"user_id,omitempty" db:"user_id"`
	FullName         string     `json:"full_name" db:"full_name"`
	Age              *int       `json:"age,omitempty" db:"age"`
	Gender           *string    `json:"gender,omitempty" db:"gender"`
	HeightCm         *float64   `json:"height_cm,omitempty" db:"height_cm"`
	CreatedAt        time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at" db:"updated_at"`
	LastMeasurement  *time.Time `json:"last_measurement_at,omitempty"`
}

type Measurement struct {
	ID       uuid.UUID `json:"id" db:"id"`
	ClientID uuid.UUID `json:"client_id" db:"client_id"`
	TakenAt  time.Time `json:"taken_at" db:"taken_at"`
	Category string    `json:"category" db:"category"`
	Name     string    `json:"name" db:"name"`
	Value    float64   `json:"value" db:"value"`
	Unit     string    `json:"unit" db:"unit"`
}

type Note struct {
	ID         uuid.UUID `json:"id" db:"id"`
	ClientID   uuid.UUID `json:"client_id" db:"client_id"`
	AuthorPTID uuid.UUID `json:"author_pt_id" db:"author_pt_id"`
	Content    string    `json:"content" db:"content"`
	CreatedAt  time.Time `json:"created_at" db:"created_at"`
}

type Program struct {
	ID            uuid.UUID `json:"id" db:"id"`
	AuthorPTID    uuid.UUID `json:"author_pt_id" db:"author_pt_id"`
	Name          string    `json:"name" db:"name"`
	Description   *string   `json:"description,omitempty" db:"description"`
	DurationWeeks *int      `json:"duration_weeks,omitempty" db:"duration_weeks"`
	IsTemplate    bool      `json:"is_template" db:"is_template"`
	CreatedAt     time.Time `json:"created_at" db:"created_at"`
}

type ProgramExercise struct {
	ID        uuid.UUID `json:"id" db:"id"`
	ProgramID uuid.UUID `json:"program_id" db:"program_id"`
	Name      string    `json:"name" db:"name"`
	Sets      *int      `json:"sets,omitempty" db:"sets"`
	Reps      *int      `json:"reps,omitempty" db:"reps"`
	LoadKg    *float64  `json:"load_kg,omitempty" db:"load_kg"`
	RestSec   *int      `json:"rest_sec,omitempty" db:"rest_sec"`
	Notes     *string   `json:"notes,omitempty" db:"notes"`
}

type ProgramAssignment struct {
	ID        uuid.UUID `json:"id" db:"id"`
	ProgramID uuid.UUID `json:"program_id" db:"program_id"`
	ClientID  uuid.UUID `json:"client_id" db:"client_id"`
	StartDate time.Time `json:"start_date" db:"start_date"`
}

type JSONB map[string]interface{}

func (j JSONB) Value() (driver.Value, error) {
	return json.Marshal(j)
}

func (j *JSONB) Scan(value interface{}) error {
	if value == nil {
		*j = nil
		return nil
	}
	bytes, ok := value.([]byte)
	if !ok {
		return json.Unmarshal([]byte(value.(string)), j)
	}
	return json.Unmarshal(bytes, j)
}

type SessionAdjustment struct {
	ID           uuid.UUID `json:"id" db:"id"`
	AssignmentID uuid.UUID `json:"assignment_id" db:"assignment_id"`
	AdjustedAt   time.Time `json:"adjusted_at" db:"adjusted_at"`
	Changes      JSONB     `json:"changes" db:"changes"`
}

type AdherenceLog struct {
	ID           uuid.UUID `json:"id" db:"id"`
	AssignmentID uuid.UUID `json:"assignment_id" db:"assignment_id"`
	ExerciseID   uuid.UUID `json:"exercise_id" db:"exercise_id"`
	SessionDate  time.Time `json:"session_date" db:"session_date"`
	Planned      JSONB     `json:"planned" db:"planned"`
	Completed    *JSONB    `json:"completed,omitempty" db:"completed"`
	CompletedFlag bool     `json:"completed_flag" db:"completed_flag"`
}

type BookingStatus string

const (
	BookingStatusPending     BookingStatus = "PENDING"
	BookingStatusConfirmed   BookingStatus = "CONFIRMED"
	BookingStatusRescheduled BookingStatus = "RESCHEDULED"
	BookingStatusCanceled    BookingStatus = "CANCELED"
)

type Availability struct {
	ID          uuid.UUID `json:"id" db:"id"`
	PTID        uuid.UUID `json:"pt_id" db:"pt_id"`
	Weekday     int       `json:"weekday" db:"weekday"`
	StartTime   string    `json:"start_time" db:"start_time"`
	EndTime     string    `json:"end_time" db:"end_time"`
	Location    *string   `json:"location,omitempty" db:"location"`
	SessionType *string   `json:"session_type,omitempty" db:"session_type"`
	CreatedAt   time.Time `json:"created_at" db:"created_at"`
}

type Booking struct {
	ID          uuid.UUID     `json:"id" db:"id"`
	PTID        uuid.UUID     `json:"pt_id" db:"pt_id"`
	ClientID    *uuid.UUID    `json:"client_id,omitempty" db:"client_id"`
	Status      BookingStatus `json:"status" db:"status"`
	StartAt     time.Time     `json:"start_at" db:"start_at"`
	EndAt       time.Time     `json:"end_at" db:"end_at"`
	Location    *string       `json:"location,omitempty" db:"location"`
	SessionType *string       `json:"session_type,omitempty" db:"session_type"`
	CreatedAt   time.Time     `json:"created_at" db:"created_at"`
}