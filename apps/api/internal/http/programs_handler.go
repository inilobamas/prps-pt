package http

import (
	"database/sql"
	"net/http"
	"strconv"

	"github.com/google/uuid"
	"github.com/labstack/echo/v4"
	"github.com/prps/api/internal/domain"
	"github.com/prps/api/internal/service"
)

type ProgramsHandler struct {
	programService *service.ProgramService
}

func NewProgramsHandler(programService *service.ProgramService) *ProgramsHandler {
	return &ProgramsHandler{
		programService: programService,
	}
}

type CreateProgramRequest struct {
	Name        string                   `json:"name" validate:"required"`
	Description string                   `json:"description"`
	IsTemplate  bool                     `json:"is_template"`
	Exercises   []CreateExerciseRequest  `json:"exercises"`
}

type CreateExerciseRequest struct {
	Name        string  `json:"name" validate:"required"`
	Sets        *int    `json:"sets"`
	Reps        *int    `json:"reps"`
	Load        *string `json:"load"`
	RestSeconds *int    `json:"rest_seconds"`
	Notes       string  `json:"notes"`
	Order       int     `json:"order"`
}

type UpdateProgramRequest struct {
	Name        string                   `json:"name"`
	Description string                   `json:"description"`
	IsTemplate  bool                     `json:"is_template"`
	Exercises   []CreateExerciseRequest  `json:"exercises"`
}

type AssignProgramRequest struct {
	ClientID   string `json:"client_id" validate:"required"`
	StartDate  string `json:"start_date" validate:"required"`
	EndDate    string `json:"end_date"`
}

// CreateProgram creates a new program
// @Summary Create a new program
// @Description Create a new program with exercises
// @Tags programs
// @Accept json
// @Produce json
// @Param program body CreateProgramRequest true "Program data"
// @Success 201 {object} domain.Envelope{data=domain.Program}
// @Failure 400 {object} domain.ErrorResponse
// @Failure 500 {object} domain.ErrorResponse
// @Router /programs [post]
func (h *ProgramsHandler) CreateProgram(c echo.Context) error {
	var req CreateProgramRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, domain.ErrorResponse{
			Code:    "INVALID_REQUEST",
			Message: "Invalid request body",
		})
	}

	// For demo, use a hardcoded PT ID
	ptID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")

	// Convert exercises
	exercises := make([]service.CreateExercise, len(req.Exercises))
	for i, ex := range req.Exercises {
		exercises[i] = service.CreateExercise{
			Name:        ex.Name,
			Sets:        ex.Sets,
			Reps:        ex.Reps,
			Load:        ex.Load,
			RestSeconds: ex.RestSeconds,
			Notes:       ex.Notes,
			Order:       ex.Order,
		}
	}

	program, err := h.programService.CreateProgram(c.Request().Context(), req.Name, req.Description, req.IsTemplate, ptID, exercises)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.ErrorResponse{
			Code:    "CREATE_FAILED",
			Message: "Failed to create program",
		})
	}

	return c.JSON(http.StatusCreated, domain.Envelope{
		Data: program,
		Msg:  "Program created successfully",
	})
}

// ListPrograms lists programs with optional filtering
// @Summary List programs
// @Description Get a list of programs with optional filtering
// @Tags programs
// @Accept json
// @Produce json
// @Param author query string false "Filter by author PT ID"
// @Param is_template query boolean false "Filter by template status"
// @Param page query integer false "Page number" default(1)
// @Param per_page query integer false "Items per page" default(10)
// @Success 200 {object} domain.Envelope{data=[]domain.Program}
// @Failure 400 {object} domain.ErrorResponse
// @Failure 500 {object} domain.ErrorResponse
// @Router /programs [get]
func (h *ProgramsHandler) ListPrograms(c echo.Context) error {
	page, _ := strconv.Atoi(c.QueryParam("page"))
	if page < 1 {
		page = 1
	}

	perPage, _ := strconv.Atoi(c.QueryParam("per_page"))
	if perPage < 1 || perPage > 100 {
		perPage = 10
	}

	authorID := c.QueryParam("author")
	isTemplate := c.QueryParam("is_template")

	var authorUUID *uuid.UUID
	if authorID != "" {
		if id, err := uuid.Parse(authorID); err == nil {
			authorUUID = &id
		}
	}

	var isTemplatePtr *bool
	if isTemplate != "" {
		if val, err := strconv.ParseBool(isTemplate); err == nil {
			isTemplatePtr = &val
		}
	}

	programs, total, err := h.programService.ListPrograms(c.Request().Context(), authorUUID, isTemplatePtr, page, perPage)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.ErrorResponse{
			Code:    "LIST_FAILED",
			Message: "Failed to list programs",
		})
	}

	return c.JSON(http.StatusOK, domain.Envelope{
		Data: programs,
		Msg:  "Programs retrieved successfully",
		Meta: &domain.Meta{
			Pagination: &domain.PaginationMeta{
				CurrentPage:  page,
				PerPage:      perPage,
				TotalPages:   (total + perPage - 1) / perPage,
				TotalItems:   total,
				CurrentCount: len(programs),
			},
		},
	})
}

// GetProgram gets a specific program by ID
// @Summary Get program
// @Description Get a specific program by ID
// @Tags programs
// @Accept json
// @Produce json
// @Param id path string true "Program ID"
// @Success 200 {object} domain.Envelope{data=domain.Program}
// @Failure 404 {object} domain.ErrorResponse
// @Failure 500 {object} domain.ErrorResponse
// @Router /programs/{id} [get]
func (h *ProgramsHandler) GetProgram(c echo.Context) error {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.ErrorResponse{
			Code:    "INVALID_ID",
			Message: "Invalid program ID",
		})
	}

	program, err := h.programService.GetProgram(c.Request().Context(), id)
	if err != nil {
		if err == sql.ErrNoRows {
			return c.JSON(http.StatusNotFound, domain.ErrorResponse{
				Code:    "PROGRAM_NOT_FOUND",
				Message: "Program not found",
			})
		}
		return c.JSON(http.StatusInternalServerError, domain.ErrorResponse{
			Code:    "GET_FAILED",
			Message: "Failed to get program",
		})
	}

	return c.JSON(http.StatusOK, domain.Envelope{
		Data: program,
		Msg:  "Program retrieved successfully",
	})
}

// UpdateProgram updates a program
// @Summary Update program
// @Description Update a program
// @Tags programs
// @Accept json
// @Produce json
// @Param id path string true "Program ID"
// @Param program body UpdateProgramRequest true "Program data"
// @Success 200 {object} domain.Envelope{data=domain.Program}
// @Failure 400 {object} domain.ErrorResponse
// @Failure 404 {object} domain.ErrorResponse
// @Failure 500 {object} domain.ErrorResponse
// @Router /programs/{id} [put]
func (h *ProgramsHandler) UpdateProgram(c echo.Context) error {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.ErrorResponse{
			Code:    "INVALID_ID",
			Message: "Invalid program ID",
		})
	}

	var req UpdateProgramRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, domain.ErrorResponse{
			Code:    "INVALID_REQUEST",
			Message: "Invalid request body",
		})
	}

	// Convert exercises
	exercises := make([]service.CreateExercise, len(req.Exercises))
	for i, ex := range req.Exercises {
		exercises[i] = service.CreateExercise{
			Name:        ex.Name,
			Sets:        ex.Sets,
			Reps:        ex.Reps,
			Load:        ex.Load,
			RestSeconds: ex.RestSeconds,
			Notes:       ex.Notes,
			Order:       ex.Order,
		}
	}

	program, err := h.programService.UpdateProgram(c.Request().Context(), id, req.Name, req.Description, req.IsTemplate, exercises)
	if err != nil {
		if err == sql.ErrNoRows {
			return c.JSON(http.StatusNotFound, domain.ErrorResponse{
				Code:    "PROGRAM_NOT_FOUND",
				Message: "Program not found",
			})
		}
		return c.JSON(http.StatusInternalServerError, domain.ErrorResponse{
			Code:    "UPDATE_FAILED",
			Message: "Failed to update program",
		})
	}

	return c.JSON(http.StatusOK, domain.Envelope{
		Data: program,
		Msg:  "Program updated successfully",
	})
}

// DeleteProgram deletes a program
// @Summary Delete program
// @Description Delete a program
// @Tags programs
// @Accept json
// @Produce json
// @Param id path string true "Program ID"
// @Success 200 {object} domain.Envelope{data=interface{}}
// @Failure 404 {object} domain.ErrorResponse
// @Failure 500 {object} domain.ErrorResponse
// @Router /programs/{id} [delete]
func (h *ProgramsHandler) DeleteProgram(c echo.Context) error {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.ErrorResponse{
			Code:    "INVALID_ID",
			Message: "Invalid program ID",
		})
	}

	err = h.programService.DeleteProgram(c.Request().Context(), id)
	if err != nil {
		if err == sql.ErrNoRows {
			return c.JSON(http.StatusNotFound, domain.ErrorResponse{
				Code:    "PROGRAM_NOT_FOUND",
				Message: "Program not found",
			})
		}
		return c.JSON(http.StatusInternalServerError, domain.ErrorResponse{
			Code:    "DELETE_FAILED",
			Message: "Failed to delete program",
		})
	}

	return c.JSON(http.StatusOK, domain.Envelope{
		Data: nil,
		Msg:  "Program deleted successfully",
	})
}

// DuplicateProgram creates a copy of an existing program
// @Summary Duplicate program
// @Description Create a copy of an existing program
// @Tags programs
// @Accept json
// @Produce json
// @Param id path string true "Program ID to duplicate"
// @Success 201 {object} domain.Envelope{data=domain.Program}
// @Failure 404 {object} domain.ErrorResponse
// @Failure 500 {object} domain.ErrorResponse
// @Router /programs/{id}/duplicate [post]
func (h *ProgramsHandler) DuplicateProgram(c echo.Context) error {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.ErrorResponse{
			Code:    "INVALID_ID",
			Message: "Invalid program ID",
		})
	}

	program, err := h.programService.DuplicateProgram(c.Request().Context(), id)
	if err != nil {
		if err == sql.ErrNoRows {
			return c.JSON(http.StatusNotFound, domain.ErrorResponse{
				Code:    "PROGRAM_NOT_FOUND",
				Message: "Program not found",
			})
		}
		return c.JSON(http.StatusInternalServerError, domain.ErrorResponse{
			Code:    "DUPLICATE_FAILED",
			Message: "Failed to duplicate program",
		})
	}

	return c.JSON(http.StatusCreated, domain.Envelope{
		Data: program,
		Msg:  "Program duplicated successfully",
	})
}

// AssignProgram assigns a program to a client
// @Summary Assign program to client
// @Description Assign a program to a client
// @Tags programs
// @Accept json
// @Produce json
// @Param id path string true "Program ID"
// @Param assignment body AssignProgramRequest true "Assignment data"
// @Success 201 {object} domain.Envelope{data=domain.Assignment}
// @Failure 400 {object} domain.ErrorResponse
// @Failure 404 {object} domain.ErrorResponse
// @Failure 500 {object} domain.ErrorResponse
// @Router /programs/{id}/assign [post]
func (h *ProgramsHandler) AssignProgram(c echo.Context) error {
	programID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.ErrorResponse{
			Code:    "INVALID_ID",
			Message: "Invalid program ID",
		})
	}

	var req AssignProgramRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, domain.ErrorResponse{
			Code:    "INVALID_REQUEST",
			Message: "Invalid request body",
		})
	}

	clientID, err := uuid.Parse(req.ClientID)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.ErrorResponse{
			Code:    "INVALID_CLIENT_ID",
			Message: "Invalid client ID",
		})
	}

	assignment, err := h.programService.AssignProgram(c.Request().Context(), programID, clientID, req.StartDate, req.EndDate)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.ErrorResponse{
			Code:    "ASSIGN_FAILED",
			Message: "Failed to assign program",
		})
	}

	return c.JSON(http.StatusCreated, domain.Envelope{
		Data: assignment,
		Msg:  "Program assigned successfully",
	})
}