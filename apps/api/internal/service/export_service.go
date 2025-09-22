package service

import (
	"context"
	"encoding/csv"
	"encoding/json"
	"fmt"
	"strconv"
	"strings"

	"github.com/google/uuid"
	"github.com/prps/api/internal/domain"
	"github.com/prps/api/internal/repo"
)

type ExportService struct {
	queries *repo.Queries
}

func NewExportService(queries *repo.Queries) *ExportService {
	return &ExportService{
		queries: queries,
	}
}

type ExportFormat string

const (
	ExportFormatCSV  ExportFormat = "csv"
	ExportFormatJSON ExportFormat = "json"
)

type ExportResponse struct {
	Format   string `json:"format"`
	Content  string `json:"content,omitempty"`
	FileURL  string `json:"file_url,omitempty"`
	Filename string `json:"filename"`
}

func (s *ExportService) ExportClientData(ctx context.Context, clientID uuid.UUID, format ExportFormat) (*ExportResponse, error) {
	// Get client info
	client, err := s.queries.GetClient(ctx, clientID)
	if err != nil {
		return nil, fmt.Errorf("failed to get client: %w", err)
	}

	// Get measurements
	measurements, err := s.queries.ListMeasurementsByClient(ctx, clientID)
	if err != nil {
		return nil, fmt.Errorf("failed to get measurements: %w", err)
	}

	// Get notes
	notes, err := s.queries.ListNotesByClient(ctx, clientID)
	if err != nil {
		return nil, fmt.Errorf("failed to get notes: %w", err)
	}

	filename := fmt.Sprintf("client_%s_export.%s", client.ID.String()[:8], string(format))

	switch format {
	case ExportFormatCSV:
		content, err := s.generateCSV(client, measurements, notes)
		if err != nil {
			return nil, fmt.Errorf("failed to generate CSV: %w", err)
		}
		return &ExportResponse{
			Format:   string(format),
			Content:  content,
			Filename: filename,
		}, nil

	case ExportFormatJSON:
		content, err := s.generateJSON(client, measurements, notes)
		if err != nil {
			return nil, fmt.Errorf("failed to generate JSON: %w", err)
		}
		return &ExportResponse{
			Format:   string(format),
			Content:  content,
			Filename: filename,
		}, nil

	default:
		return nil, fmt.Errorf("unsupported export format: %s", format)
	}
}

func (s *ExportService) generateCSV(client repo.Client, measurements []repo.Measurement, notes []repo.Note) (string, error) {
	var builder strings.Builder
	writer := csv.NewWriter(&builder)

	// Write client info header
	writer.Write([]string{"Section", "Field", "Value", "Date"})
	writer.Write([]string{"Client", "ID", client.ID.String(), client.CreatedAt.Format("2006-01-02")})
	writer.Write([]string{"Client", "Name", client.FullName, ""})
	
	if client.Age != nil {
		writer.Write([]string{"Client", "Age", strconv.Itoa(*client.Age), ""})
	}
	if client.Gender != nil {
		writer.Write([]string{"Client", "Gender", *client.Gender, ""})
	}
	if client.HeightCm != nil {
		writer.Write([]string{"Client", "Height (cm)", fmt.Sprintf("%.2f", *client.HeightCm), ""})
	}

	// Write measurements
	writer.Write([]string{"", "", "", ""}) // Empty row
	writer.Write([]string{"Measurements", "Category", "Name", "Value", "Unit", "Date"})
	
	for _, m := range measurements {
		writer.Write([]string{
			"Measurement",
			m.Category,
			m.Name,
			m.Value,
			m.Unit,
			m.TakenAt.Format("2006-01-02"),
		})
	}

	// Write notes
	writer.Write([]string{"", "", "", ""}) // Empty row
	writer.Write([]string{"Notes", "Content", "Date"})
	
	for _, n := range notes {
		writer.Write([]string{
			"Note",
			n.Content,
			n.CreatedAt.Format("2006-01-02 15:04:05"),
		})
	}

	writer.Flush()
	if err := writer.Error(); err != nil {
		return "", err
	}

	return builder.String(), nil
}

func (s *ExportService) generateJSON(client repo.Client, measurements []repo.Measurement, notes []repo.Note) (string, error) {
	exportData := map[string]interface{}{
		"client": map[string]interface{}{
			"id":         client.ID,
			"full_name":  client.FullName,
			"age":        client.Age,
			"gender":     client.Gender,
			"height_cm":  client.HeightCm,
			"created_at": client.CreatedAt,
			"updated_at": client.UpdatedAt,
		},
		"measurements": measurements,
		"notes":        notes,
		"export_info": map[string]interface{}{
			"exported_at":        "now",
			"total_measurements": len(measurements),
			"total_notes":        len(notes),
		},
	}

	jsonData, err := json.MarshalIndent(exportData, "", "  ")
	if err != nil {
		return "", err
	}

	return string(jsonData), nil
}