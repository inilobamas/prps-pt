package http

import (
	"net/http"

	"github.com/google/uuid"
	"github.com/labstack/echo/v4"
	"github.com/prps/api/internal/domain"
	"github.com/prps/api/internal/service"
)

type MeasurementsHandler struct {
	measurementService *service.MeasurementService
}

func NewMeasurementsHandler(measurementService *service.MeasurementService) *MeasurementsHandler {
	return &MeasurementsHandler{
		measurementService: measurementService,
	}
}

// CreateMeasurement godoc
// @Summary Add a measurement for a client
// @Description Add a new measurement record for a specific client
// @Tags measurements
// @Accept json
// @Produce json
// @Param id path string true "Client ID"
// @Param measurement body service.CreateMeasurementRequest true "Measurement data"
// @Success 201 {object} domain.APIResponse{data=domain.Measurement}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /clients/{id}/measurements [post]
func (h *MeasurementsHandler) CreateMeasurement(c echo.Context) error {
	clientIDStr := c.Param("id")
	clientID, err := uuid.Parse(clientIDStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_ID",
				Message: "Invalid client ID format",
			},
		})
	}

	var req service.CreateMeasurementRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_REQUEST",
				Message: "Invalid request body",
				Details: err.Error(),
			},
		})
	}

	// Validation
	if req.Category == "" {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "VALIDATION_ERROR",
				Message: "Category is required",
			},
		})
	}

	validCategories := map[string]bool{
		"Body": true, "Strength": true, "Endurance": true, "Custom": true,
	}
	if !validCategories[req.Category] {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "VALIDATION_ERROR",
				Message: "Category must be one of: Body, Strength, Endurance, Custom",
			},
		})
	}

	if req.Name == "" {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "VALIDATION_ERROR",
				Message: "Name is required",
			},
		})
	}

	if req.Unit == "" {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "VALIDATION_ERROR",
				Message: "Unit is required",
			},
		})
	}

	measurement, err := h.measurementService.CreateMeasurement(c.Request().Context(), clientID, req)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to create measurement",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusCreated, domain.APIResponse{
		Message: "Measurement recorded successfully",
		Data:    measurement,
	})
}

// ListMeasurements godoc
// @Summary List measurements for a client
// @Description Get all measurements for a specific client
// @Tags measurements
// @Accept json
// @Produce json
// @Param id path string true "Client ID"
// @Success 200 {object} domain.APIResponse{data=[]domain.Measurement}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /clients/{id}/measurements [get]
func (h *MeasurementsHandler) ListMeasurements(c echo.Context) error {
	clientIDStr := c.Param("id")
	clientID, err := uuid.Parse(clientIDStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_ID",
				Message: "Invalid client ID format",
			},
		})
	}

	measurements, err := h.measurementService.ListMeasurementsByClient(c.Request().Context(), clientID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to list measurements",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Measurements retrieved successfully",
		Data:    measurements,
	})
}

// DeleteMeasurement godoc
// @Summary Delete a measurement
// @Description Delete a specific measurement by ID
// @Tags measurements
// @Accept json
// @Produce json
// @Param measurementId path string true "Measurement ID"
// @Success 200 {object} domain.APIResponse
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /measurements/{measurementId} [delete]
func (h *MeasurementsHandler) DeleteMeasurement(c echo.Context) error {
	measurementIDStr := c.Param("measurementId")
	measurementID, err := uuid.Parse(measurementIDStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_ID",
				Message: "Invalid measurement ID format",
			},
		})
	}

	err = h.measurementService.DeleteMeasurement(c.Request().Context(), measurementID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to delete measurement",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Measurement deleted successfully",
	})
}