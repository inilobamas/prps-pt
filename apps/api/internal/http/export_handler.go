package http

import (
	"net/http"

	"github.com/google/uuid"
	"github.com/labstack/echo/v4"
	"github.com/prps/api/internal/domain"
	"github.com/prps/api/internal/service"
)

type ExportHandler struct {
	exportService *service.ExportService
}

func NewExportHandler(exportService *service.ExportService) *ExportHandler {
	return &ExportHandler{
		exportService: exportService,
	}
}

// ExportClientData godoc
// @Summary Export client data
// @Description Export client data including measurements and notes in CSV or JSON format
// @Tags export
// @Accept json
// @Produce json
// @Param id path string true "Client ID"
// @Param format query string false "Export format (csv or json)" default(json)
// @Success 200 {object} domain.APIResponse{data=service.ExportResponse}
// @Failure 400 {object} domain.APIResponse{error=domain.APIError}
// @Failure 404 {object} domain.APIResponse{error=domain.APIError}
// @Failure 500 {object} domain.APIResponse{error=domain.APIError}
// @Router /clients/{id}/export [get]
func (h *ExportHandler) ExportClientData(c echo.Context) error {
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

	formatStr := c.QueryParam("format")
	if formatStr == "" {
		formatStr = "json"
	}

	var format service.ExportFormat
	switch formatStr {
	case "csv":
		format = service.ExportFormatCSV
	case "json":
		format = service.ExportFormatJSON
	default:
		return c.JSON(http.StatusBadRequest, domain.APIResponse{
			Error: &domain.APIError{
				Code:    "INVALID_FORMAT",
				Message: "Format must be 'csv' or 'json'",
			},
		})
	}

	exportData, err := h.exportService.ExportClientData(c.Request().Context(), clientID, format)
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
				Message: "Failed to export client data",
				Details: err.Error(),
			},
		})
	}

	// Set appropriate content type for direct download
	if format == service.ExportFormatCSV {
		c.Response().Header().Set("Content-Type", "text/csv")
		c.Response().Header().Set("Content-Disposition", "attachment; filename="+exportData.Filename)
		return c.String(http.StatusOK, exportData.Content)
	} else {
		c.Response().Header().Set("Content-Type", "application/json")
		c.Response().Header().Set("Content-Disposition", "attachment; filename="+exportData.Filename)
		return c.String(http.StatusOK, exportData.Content)
	}
}