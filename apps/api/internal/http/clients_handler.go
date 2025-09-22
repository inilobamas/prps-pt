package http

import (
	"net/http"
	"strconv"

	"github.com/google/uuid"
	"github.com/labstack/echo/v4"
	"github.com/prps/api/internal/domain"
	"github.com/prps/api/internal/service"
)

type ClientsHandler struct {
	clientService *service.ClientService
}

func NewClientsHandler(clientService *service.ClientService) *ClientsHandler {
	return &ClientsHandler{
		clientService: clientService,
	}
}

// CreateClient godoc
// @Summary Create a new client
// @Description Create a new client with the provided information
// @Tags clients
// @Accept json
// @Produce json
// @Param client body service.CreateClientRequest true "Client data"
// @Success 201 {object} domain.APIResponse{data=domain.Client}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /clients [post]
func (h *ClientsHandler) CreateClient(c echo.Context) error {
	var req service.CreateClientRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_REQUEST",
				Message: "Invalid request body",
				Details: err.Error(),
			},
		})
	}

	if req.FullName == "" {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "VALIDATION_ERROR",
				Message: "Full name is required",
			},
		})
	}

	if req.Age != nil && *req.Age < 10 {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "VALIDATION_ERROR",
				Message: "Age must be at least 10",
			},
		})
	}

	client, err := h.clientService.CreateClient(c.Request().Context(), req)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to create client",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusCreated, domain.APIResponse{
		Message: "Client created successfully",
		Data:    client,
	})
}

// GetClient godoc
// @Summary Get a client by ID
// @Description Get a client by their UUID
// @Tags clients
// @Accept json
// @Produce json
// @Param id path string true "Client ID"
// @Success 200 {object} domain.APIResponse{data=domain.Client}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 404 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /clients/{id} [get]
func (h *ClientsHandler) GetClient(c echo.Context) error {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_ID",
				Message: "Invalid client ID format",
			},
		})
	}

	client, err := h.clientService.GetClient(c.Request().Context(), id)
	if err != nil {
		if err.Error() == "client not found" {
			return c.JSON(http.StatusNotFound, domain.APIResponse{
				Error: &domain.APIError{
					Code:    "NOT_FOUND",
					Message: "Client not found",
				},
			})
		}
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to get client",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Client retrieved successfully",
		Data:    client,
	})
}

// UpdateClient godoc
// @Summary Update a client
// @Description Update a client's information
// @Tags clients
// @Accept json
// @Produce json
// @Param id path string true "Client ID"
// @Param client body service.UpdateClientRequest true "Updated client data"
// @Success 200 {object} domain.APIResponse{data=domain.Client}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 404 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /clients/{id} [put]
func (h *ClientsHandler) UpdateClient(c echo.Context) error {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_ID",
				Message: "Invalid client ID format",
			},
		})
	}

	var req service.UpdateClientRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_REQUEST",
				Message: "Invalid request body",
				Details: err.Error(),
			},
		})
	}

	if req.FullName == "" {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "VALIDATION_ERROR",
				Message: "Full name is required",
			},
		})
	}

	if req.Age != nil && *req.Age < 10 {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "VALIDATION_ERROR",
				Message: "Age must be at least 10",
			},
		})
	}

	client, err := h.clientService.UpdateClient(c.Request().Context(), id, req)
	if err != nil {
		if err.Error() == "client not found" {
			return c.JSON(http.StatusNotFound, domain.APIResponse{
				Error: &domain.APIError{
					Code:    "NOT_FOUND",
					Message: "Client not found",
				},
			})
		}
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to update client",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Client updated successfully",
		Data:    client,
	})
}

// DeleteClient godoc
// @Summary Delete a client
// @Description Delete a client by their UUID
// @Tags clients
// @Accept json
// @Produce json
// @Param id path string true "Client ID"
// @Success 200 {object} domain.APIResponse
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /clients/{id} [delete]
func (h *ClientsHandler) DeleteClient(c echo.Context) error {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_ID",
				Message: "Invalid client ID format",
			},
		})
	}

	err = h.clientService.DeleteClient(c.Request().Context(), id)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to delete client",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.APIResponse{
		Message: "Client deleted successfully",
	})
}

// ListClients godoc
// @Summary List clients
// @Description Get a paginated list of clients
// @Tags clients
// @Accept json
// @Produce json
// @Param page query int false "Page number" default(1)
// @Param per_page query int false "Items per page" default(10)
// @Success 200 {object} domain.PaginatedResponse{data=[]domain.Client}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /clients [get]
func (h *ClientsHandler) ListClients(c echo.Context) error {
	page := 1
	perPage := 10

	if pageStr := c.QueryParam("page"); pageStr != "" {
		if p, err := strconv.Atoi(pageStr); err == nil && p > 0 {
			page = p
		}
	}

	if perPageStr := c.QueryParam("per_page"); perPageStr != "" {
		if pp, err := strconv.Atoi(perPageStr); err == nil && pp > 0 && pp <= 100 {
			perPage = pp
		}
	}

	clients, pagination, err := h.clientService.ListClients(c.Request().Context(), page, perPage)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INTERNAL_ERROR",
				Message: "Failed to list clients",
				Details: err.Error(),
			},
		})
	}

	return c.JSON(http.StatusOK, domain.PaginatedResponse{
		Message: "Retrieved clients successfully",
		Data:    clients,
		Meta: &domain.Pagination{
			Pagination: *pagination,
		},
	})
}