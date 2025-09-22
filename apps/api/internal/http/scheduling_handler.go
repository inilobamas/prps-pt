package http

import (
	"net/http"
	"time"

	"github.com/google/uuid"
	"github.com/labstack/echo/v4"
	"github.com/prps/api/internal/domain"
	"github.com/prps/api/internal/service"
)

type SchedulingHandler struct {
	schedulingService *service.SchedulingService
}

func NewSchedulingHandler(schedulingService *service.SchedulingService) *SchedulingHandler {
	return &SchedulingHandler{
		schedulingService: schedulingService,
	}
}

// Availability endpoints

// CreateAvailability godoc
// @Summary Create a new availability slot
// @Description Create a new availability slot for a personal trainer
// @Tags scheduling
// @Accept json
// @Produce json
// @Param availability body service.CreateAvailabilityRequest true "Availability data"
// @Success 201 {object} domain.APIResponse{data=domain.Availability}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /availability [post]
func (h *SchedulingHandler) CreateAvailability(c echo.Context) error {
	var req service.CreateAvailabilityRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_REQUEST",
				Message: "Invalid request body",
				Details: err.Error(),
			},
		})
	}

	availability, err := h.schedulingService.CreateAvailability(c.Request().Context(), req)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to create availability",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusCreated, domain.APIResponse{
		Message: "Availability created successfully",
		Data:    availability,
	})
}

// ListAvailabilityByPT godoc
// @Summary List availability slots for a PT
// @Description Get all availability slots for a specific personal trainer
// @Tags scheduling
// @Accept json
// @Produce json
// @Param pt_id path string true "PT ID"
// @Success 200 {object} domain.APIResponse{data=[]domain.Availability}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /availability/pt/{pt_id} [get]
func (h *SchedulingHandler) ListAvailabilityByPT(c echo.Context) error {
	ptIDStr := c.Param("pt_id")
	ptID, err := uuid.Parse(ptIDStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_PT_ID",
				Message: "Invalid PT ID format",
			},
		})
	}

	availabilities, err := h.schedulingService.ListAvailabilityByPT(c.Request().Context(), ptID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to list availability",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Availability retrieved successfully",
		Data:    availabilities,
	})
}

// GetAvailability godoc
// @Summary Get a specific availability slot
// @Description Get details of a specific availability slot
// @Tags scheduling
// @Accept json
// @Produce json
// @Param id path string true "Availability ID"
// @Success 200 {object} domain.APIResponse{data=domain.Availability}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 404 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /availability/{id} [get]
func (h *SchedulingHandler) GetAvailability(c echo.Context) error {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_ID",
				Message: "Invalid availability ID format",
			},
		})
	}

	availability, err := h.schedulingService.GetAvailability(c.Request().Context(), id)
	if err != nil {
		return c.JSON(http.StatusNotFound, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "NOT_FOUND",
				Message: "Availability not found",
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Availability retrieved successfully",
		Data:    availability,
	})
}

// UpdateAvailability godoc
// @Summary Update an availability slot
// @Description Update an existing availability slot
// @Tags scheduling
// @Accept json
// @Produce json
// @Param id path string true "Availability ID"
// @Param availability body service.UpdateAvailabilityRequest true "Updated availability data"
// @Success 200 {object} domain.APIResponse{data=domain.Availability}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 404 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /availability/{id} [put]
func (h *SchedulingHandler) UpdateAvailability(c echo.Context) error {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_ID",
				Message: "Invalid availability ID format",
			},
		})
	}

	var req service.UpdateAvailabilityRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_REQUEST",
				Message: "Invalid request body",
				Details: err.Error(),
			},
		})
	}

	availability, err := h.schedulingService.UpdateAvailability(c.Request().Context(), id, req)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to update availability",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Availability updated successfully",
		Data:    availability,
	})
}

// DeleteAvailability godoc
// @Summary Delete an availability slot
// @Description Delete an existing availability slot
// @Tags scheduling
// @Accept json
// @Produce json
// @Param id path string true "Availability ID"
// @Success 200 {object} domain.APIResponse
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 404 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /availability/{id} [delete]
func (h *SchedulingHandler) DeleteAvailability(c echo.Context) error {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_ID",
				Message: "Invalid availability ID format",
			},
		})
	}

	err = h.schedulingService.DeleteAvailability(c.Request().Context(), id)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to delete availability",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Availability deleted successfully",
	})
}

// Booking endpoints

// CreateBooking godoc
// @Summary Create a new booking
// @Description Create a new booking for a session
// @Tags scheduling
// @Accept json
// @Produce json
// @Param booking body service.CreateBookingRequest true "Booking data"
// @Success 201 {object} domain.APIResponse{data=domain.Booking}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 409 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /bookings [post]
func (h *SchedulingHandler) CreateBooking(c echo.Context) error {
	var req service.CreateBookingRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_REQUEST",
				Message: "Invalid request body",
				Details: err.Error(),
			},
		})
	}

	booking, err := h.schedulingService.CreateBooking(c.Request().Context(), req)
	if err != nil {
		if err.Error() == "booking conflicts with existing booking" {
			return c.JSON(http.StatusConflict, domain.APIResponse{
				Error: &domain.APIError{
					Code:    "BOOKING_CONFLICT",
					Message: "The requested time slot conflicts with an existing booking",
				},
			})
		}
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to create booking",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusCreated, domain.APIResponse{
		Message: "Booking created successfully",
		Data:    booking,
	})
}

// GetBooking godoc
// @Summary Get a specific booking
// @Description Get details of a specific booking
// @Tags scheduling
// @Accept json
// @Produce json
// @Param id path string true "Booking ID"
// @Success 200 {object} domain.APIResponse{data=domain.Booking}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 404 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /bookings/{id} [get]
func (h *SchedulingHandler) GetBooking(c echo.Context) error {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_ID",
				Message: "Invalid booking ID format",
			},
		})
	}

	booking, err := h.schedulingService.GetBooking(c.Request().Context(), id)
	if err != nil {
		return c.JSON(http.StatusNotFound, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "NOT_FOUND",
				Message: "Booking not found",
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Booking retrieved successfully",
		Data:    booking,
	})
}

// ListBookingsByPT godoc
// @Summary List bookings for a PT
// @Description Get all bookings for a specific personal trainer
// @Tags scheduling
// @Accept json
// @Produce json
// @Param pt_id path string true "PT ID"
// @Success 200 {object} domain.APIResponse{data=[]domain.Booking}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /bookings/pt/{pt_id} [get]
func (h *SchedulingHandler) ListBookingsByPT(c echo.Context) error {
	ptIDStr := c.Param("pt_id")
	ptID, err := uuid.Parse(ptIDStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_PT_ID",
				Message: "Invalid PT ID format",
			},
		})
	}

	bookings, err := h.schedulingService.ListBookingsByPT(c.Request().Context(), ptID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to list bookings",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Bookings retrieved successfully",
		Data:    bookings,
	})
}

// ListBookingsByClient godoc
// @Summary List bookings for a client
// @Description Get all bookings for a specific client
// @Tags scheduling
// @Accept json
// @Produce json
// @Param client_id path string true "Client ID"
// @Success 200 {object} domain.APIResponse{data=[]domain.Booking}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /bookings/client/{client_id} [get]
func (h *SchedulingHandler) ListBookingsByClient(c echo.Context) error {
	clientIDStr := c.Param("client_id")
	clientID, err := uuid.Parse(clientIDStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_CLIENT_ID",
				Message: "Invalid client ID format",
			},
		})
	}

	bookings, err := h.schedulingService.ListBookingsByClient(c.Request().Context(), clientID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to list bookings",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Bookings retrieved successfully",
		Data:    bookings,
	})
}

// ListBookingsByDateRange godoc
// @Summary List bookings by date range
// @Description Get all bookings within a specific date range
// @Tags scheduling
// @Accept json
// @Produce json
// @Param start_date query string true "Start date (RFC3339 format)"
// @Param end_date query string true "End date (RFC3339 format)"
// @Success 200 {object} domain.APIResponse{data=[]domain.Booking}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /bookings [get]
func (h *SchedulingHandler) ListBookingsByDateRange(c echo.Context) error {
	startDateStr := c.QueryParam("start_date")
	endDateStr := c.QueryParam("end_date")

	if startDateStr == "" || endDateStr == "" {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "MISSING_PARAMETERS",
				Message: "start_date and end_date query parameters are required",
			},
		})
	}

	startDate, err := time.Parse(time.RFC3339, startDateStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_START_DATE",
				Message: "Invalid start_date format, use RFC3339",
			},
		})
	}

	endDate, err := time.Parse(time.RFC3339, endDateStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_END_DATE",
				Message: "Invalid end_date format, use RFC3339",
			},
		})
	}

	bookings, err := h.schedulingService.ListBookingsByDateRange(c.Request().Context(), startDate, endDate)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to list bookings",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Bookings retrieved successfully",
		Data:    bookings,
	})
}

// UpdateBookingStatus godoc
// @Summary Update booking status
// @Description Update the status of an existing booking
// @Tags scheduling
// @Accept json
// @Produce json
// @Param id path string true "Booking ID"
// @Param status body service.UpdateBookingStatusRequest true "Updated booking status"
// @Success 200 {object} domain.APIResponse{data=domain.Booking}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 404 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /bookings/{id}/status [put]
func (h *SchedulingHandler) UpdateBookingStatus(c echo.Context) error {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_ID",
				Message: "Invalid booking ID format",
			},
		})
	}

	var req service.UpdateBookingStatusRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_REQUEST",
				Message: "Invalid request body",
				Details: err.Error(),
			},
		})
	}

	booking, err := h.schedulingService.UpdateBookingStatus(c.Request().Context(), id, req)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to update booking status",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Booking status updated successfully",
		Data:    booking,
	})
}