package http

import (
	"net/http"

	"github.com/google/uuid"
	"github.com/labstack/echo/v4"
	"github.com/prps/api/internal/domain"
	"github.com/prps/api/internal/service"
)

type NotesHandler struct {
	noteService *service.NoteService
}

func NewNotesHandler(noteService *service.NoteService) *NotesHandler {
	return &NotesHandler{
		noteService: noteService,
	}
}

// CreateNote godoc
// @Summary Add a note for a client
// @Description Add a new note for a specific client
// @Tags notes
// @Accept json
// @Produce json
// @Param id path string true "Client ID"
// @Param note body service.CreateNoteRequest true "Note data"
// @Success 201 {object} domain.APIResponse{data=domain.Note}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /clients/{id}/notes [post]
func (h *NotesHandler) CreateNote(c echo.Context) error {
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

	// Get PT ID from JWT token (this should come from middleware)
	authorPTIDStr, ok := c.Get("user_id").(string)
	if !ok {
		return c.JSON(http.StatusUnauthorized, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "UNAUTHORIZED",
				Message: "User ID not found in token",
			},
		})
	}

	authorPTID, err := uuid.Parse(authorPTIDStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_TOKEN",
				Message: "Invalid user ID in token",
			},
		})
	}

	var req service.CreateNoteRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_REQUEST",
				Message: "Invalid request body",
				Details: err.Error(),
			},
		})
	}

	if req.Content == "" {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "VALIDATION_ERROR",
				Message: "Content is required",
			},
		})
	}

	if len(req.Content) > 500 {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "VALIDATION_ERROR",
				Message: "Content must be 500 characters or less",
			},
		})
	}

	note, err := h.noteService.CreateNote(c.Request().Context(), clientID, authorPTID, req)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to create note",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusCreated, domain.APIResponse{
		Message: "Note added successfully",
		Data:    note,
	})
}

// ListNotes godoc
// @Summary List notes for a client
// @Description Get all notes for a specific client
// @Tags notes
// @Accept json
// @Produce json
// @Param id path string true "Client ID"
// @Success 200 {object} domain.APIResponse{data=[]domain.Note}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /clients/{id}/notes [get]
func (h *NotesHandler) ListNotes(c echo.Context) error {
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

	notes, err := h.noteService.ListNotesByClient(c.Request().Context(), clientID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to list notes",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Notes retrieved successfully",
		Data:    notes,
	})
}

// DeleteNote godoc
// @Summary Delete a note
// @Description Delete a specific note by ID
// @Tags notes
// @Accept json
// @Produce json
// @Param noteId path string true "Note ID"
// @Success 200 {object} domain.APIResponse
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /notes/{noteId} [delete]
func (h *NotesHandler) DeleteNote(c echo.Context) error {
	noteIDStr := c.Param("noteId")
	noteID, err := uuid.Parse(noteIDStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_ID",
				Message: "Invalid note ID format",
			},
		})
	}

	err = h.noteService.DeleteNote(c.Request().Context(), noteID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to delete note",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Note deleted successfully",
	})
}