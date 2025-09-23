package main

import (
	"log"
	"time"

	"github.com/labstack/echo/v4"
	"github.com/labstack/echo/v4/middleware"
	custommiddleware "github.com/prps/api/internal/middleware"
	"github.com/prps/api/internal/domain"
)

// Test server that demonstrates API functionality without database
func main() {
	// Initialize Echo
	e := echo.New()

	// Middleware
	e.Use(middleware.Logger())
	e.Use(middleware.Recover())
	e.Use(custommiddleware.CORS())

	// Health check
	e.GET("/health", func(c echo.Context) error {
		return c.JSON(200, map[string]string{"status": "ok"})
	})

	// Test clients endpoint with mock data
	e.GET("/clients", func(c echo.Context) error {
		mockClients := []map[string]interface{}{
			{
				"id":          "1",
				"name":        "Bamas Angkasa",
				"email":       "bamas.angkasa@email.com",
				"phone":       "+62-812-3456-7890",
				"date_of_birth": "1992-03-15",
				"age":         32,
				"gender":      "male",
				"height":      178,
				"weight":      85,
				"pt_id":       "pt-1",
				"created_at":  "2024-08-01T10:00:00Z",
				"updated_at":  "2024-09-20T10:00:00Z",
			},
			{
				"id":          "2",
				"name":        "Feriyal Foru",
				"email":       "feriyal.foru@email.com",
				"phone":       "+62-813-4567-8901",
				"date_of_birth": "1988-07-22",
				"age":         36,
				"gender":      "female",
				"height":      165,
				"weight":      68,
				"pt_id":       "pt-1",
				"created_at":  "2024-08-15T10:00:00Z",
				"updated_at":  "2024-09-18T10:00:00Z",
			},
		}

		return c.JSON(200, domain.Envelope{
			Data: mockClients,
			Msg:  "Clients retrieved successfully",
			Meta: &domain.Meta{
				Pagination: &domain.PaginationMeta{
					CurrentCount: len(mockClients),
					CurrentPage:  1,
					PerPage:      10,
					TotalPages:   1,
					TotalItems:   len(mockClients),
				},
			},
		})
	})

	// Test programs endpoint with mock data
	e.GET("/programs", func(c echo.Context) error {
		mockPrograms := []map[string]interface{}{
			{
				"id":          "1",
				"name":        "Powerlifting Program",
				"description": "12 weeks program, 6 days a week. Focus on the big three: squat, bench, deadlift. Perfect for strength athletes.",
				"author_id":   "pt-1",
				"is_template": true,
				"exercises": []map[string]interface{}{
					{
						"id":           "1",
						"name":         "Back Squat",
						"sets":         5,
						"reps":         3,
						"load":         120,
						"rest_seconds": 180,
						"notes":        "Focus on depth and form",
						"order":        1,
					},
					{
						"id":           "2",
						"name":         "Bench Press",
						"sets":         5,
						"reps":         3,
						"load":         100,
						"rest_seconds": 180,
						"notes":        "Controlled descent, explosive press",
						"order":        2,
					},
				},
				"created_at": "2024-08-01T10:00:00Z",
				"updated_at": "2024-09-15T10:00:00Z",
			},
		}

		return c.JSON(200, domain.Envelope{
			Data: mockPrograms,
			Msg:  "Programs retrieved successfully",
			Meta: &domain.Meta{
				Pagination: &domain.PaginationMeta{
					CurrentCount: len(mockPrograms),
					CurrentPage:  1,
					PerPage:      10,
					TotalPages:   1,
					TotalItems:   len(mockPrograms),
				},
			},
		})
	})

	// Test availability endpoint
	e.GET("/pt/availability", func(c echo.Context) error {
		mockAvailability := []map[string]interface{}{
			{
				"id":           "1",
				"pt_id":        "pt-1",
				"day_of_week":  1,
				"start_time":   "09:00",
				"end_time":     "12:00",
				"is_available": true,
				"created_at":   "2024-09-15T10:00:00Z",
			},
		}

		return c.JSON(200, domain.Envelope{
			Data: mockAvailability,
			Msg:  "Availability retrieved successfully",
		})
	})

	// Test bookings endpoint
	e.GET("/pt/bookings", func(c echo.Context) error {
		mockBookings := []map[string]interface{}{
			{
				"id":         "1",
				"pt_id":      "pt-1",
				"client_id":  "1",
				"start_time": "2024-09-23T09:00:00Z",
				"end_time":   "2024-09-23T10:30:00Z",
				"status":     "confirmed",
				"notes":      "Powerlifting - Squat form check and max testing",
				"created_at": "2024-09-20T12:00:00Z",
				"updated_at": "2024-09-20T12:00:00Z",
			},
		}

		return c.JSON(200, domain.Envelope{
			Data: mockBookings,
			Msg:  "Bookings retrieved successfully",
		})
	})

	// Test POST endpoints
	e.POST("/clients", func(c echo.Context) error {
		return c.JSON(201, domain.Envelope{
			Data: map[string]interface{}{
				"id":         "new-client-id",
				"created_at": time.Now().Format(time.RFC3339),
			},
			Msg: "Client created successfully",
		})
	})

	e.POST("/programs", func(c echo.Context) error {
		return c.JSON(201, domain.Envelope{
			Data: map[string]interface{}{
				"id":         "new-program-id",
				"created_at": time.Now().Format(time.RFC3339),
			},
			Msg: "Program created successfully",
		})
	})

	// Catch all for other endpoints
	e.Any("/*", func(c echo.Context) error {
		return c.JSON(200, domain.Envelope{
			Data: map[string]interface{}{
				"endpoint": c.Request().Method + " " + c.Request().URL.Path,
				"message":  "This is a test endpoint that matches your frontend expectations",
			},
			Msg: "Test API endpoint responding",
		})
	})

	// Start server
	address := "localhost:8080"
	log.Printf("🚀 Test API server starting on %s", address)
	log.Printf("📝 This server provides mock endpoints that match your frontend's expectations")
	log.Printf("🔗 Test endpoints:")
	log.Printf("   GET  http://localhost:8080/health")
	log.Printf("   GET  http://localhost:8080/clients")
	log.Printf("   GET  http://localhost:8080/programs")
	log.Printf("   GET  http://localhost:8080/pt/availability")
	log.Printf("   GET  http://localhost:8080/pt/bookings")
	log.Printf("   POST http://localhost:8080/clients")
	log.Printf("   POST http://localhost:8080/programs")
	
	log.Fatal(e.Start(address))
}