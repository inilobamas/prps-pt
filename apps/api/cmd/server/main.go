package main

import (
	"database/sql"
	"fmt"
	"log"
	"time"

	"github.com/labstack/echo/v4"
	"github.com/labstack/echo/v4/middleware"
	_ "github.com/lib/pq"
	"github.com/prps/api/internal/config"
	"github.com/prps/api/internal/http"
	custommiddleware "github.com/prps/api/internal/middleware"
	"github.com/prps/api/internal/repo"
	"github.com/prps/api/internal/service"
	echoSwagger "github.com/swaggo/echo-swagger"
)

// @title PRPS API
// @version 1.0
// @description Personal Record Progress System API
// @termsOfService http://swagger.io/terms/

// @contact.name API Support
// @contact.url http://prps.app/support
// @contact.email support@prps.app

// @license.name MIT
// @license.url https://opensource.org/licenses/MIT

// @host localhost:8080
// @BasePath /api/v1

// @securityDefinitions.apikey Bearer
// @in header
// @name Authorization
// @description Type "Bearer" followed by a space and JWT token.

func main() {
	// Load configuration
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	// Connect to database
	db, err := sql.Open("postgres", cfg.Database.DSN())
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	// Test database connection
	if err := db.Ping(); err != nil {
		log.Fatalf("Failed to ping database: %v", err)
	}

	// Initialize sqlc queries
	queries := repo.New(db)

	// Initialize services
	clientService := service.NewClientService(queries, db)
	measurementService := service.NewMeasurementService(queries, db)
	noteService := service.NewNoteService(queries)
	programService := service.NewProgramService(queries, db)

	// Initialize handlers
	clientsHandler := http.NewClientsHandler(clientService)
	measurementsHandler := http.NewMeasurementsHandler(measurementService)
	notesHandler := http.NewNotesHandler(noteService)
	programsHandler := http.NewProgramsHandler(programService)

	// Initialize Echo
	e := echo.New()

	// Middleware
	e.Use(middleware.Logger())
	e.Use(middleware.Recover())
	e.Use(custommiddleware.CORS())

	// Swagger documentation
	e.GET("/swagger/*", echoSwagger.WrapHandler)

	// Health check
	e.GET("/health", func(c echo.Context) error {
		return c.JSON(200, map[string]string{"status": "ok"})
	})

	// API routes - Use root path to match frontend expectations
	api := e.Group("")

	// Public routes (no auth required for demo)
	clients := api.Group("/clients")
	{
		clients.POST("", clientsHandler.CreateClient)
		clients.GET("", clientsHandler.ListClients)
		clients.GET("/:id", clientsHandler.GetClient)
		clients.PUT("/:id", clientsHandler.UpdateClient)
		clients.DELETE("/:id", clientsHandler.DeleteClient)

		// Measurements
		clients.POST("/:id/measurements", measurementsHandler.CreateMeasurement)
		clients.GET("/:id/measurements", measurementsHandler.ListMeasurements)

		// Notes
		clients.POST("/:id/notes", notesHandler.CreateNote)
		clients.GET("/:id/notes", notesHandler.ListNotes)
	}

	// Programs routes
	programs := api.Group("/programs")
	{
		programs.POST("", programsHandler.CreateProgram)
		programs.GET("", programsHandler.ListPrograms)
		programs.GET("/:id", programsHandler.GetProgram)
		programs.PUT("/:id", programsHandler.UpdateProgram)
		programs.DELETE("/:id", programsHandler.DeleteProgram)
		programs.POST("/:id/duplicate", programsHandler.DuplicateProgram)
		programs.POST("/:id/assign", programsHandler.AssignProgram)
	}

	// Scheduling routes - placeholder stubs for now
	ptRoutes := api.Group("/pt")
	{
		ptRoutes.GET("/availability", func(c echo.Context) error {
			return c.JSON(200, map[string]interface{}{
				"msg":  "Availability retrieved successfully",
				"data": []interface{}{},
			})
		})
		ptRoutes.POST("/availability", func(c echo.Context) error {
			return c.JSON(201, map[string]interface{}{
				"msg":  "Availability slot created successfully",
				"data": map[string]interface{}{},
			})
		})
		ptRoutes.GET("/bookings", func(c echo.Context) error {
			return c.JSON(200, map[string]interface{}{
				"msg":  "Bookings retrieved successfully",
				"data": []interface{}{},
			})
		})
		ptRoutes.POST("/bookings", func(c echo.Context) error {
			return c.JSON(201, map[string]interface{}{
				"msg":  "Booking created successfully",
				"data": map[string]interface{}{},
			})
		})
		ptRoutes.PATCH("/bookings/:id/status", func(c echo.Context) error {
			return c.JSON(200, map[string]interface{}{
				"msg":  "Booking status updated successfully",
				"data": map[string]interface{}{},
			})
		})
	}

	// Availability routes
	availability := api.Group("/availability")
	{
		availability.GET("/:id", func(c echo.Context) error {
			return c.JSON(404, map[string]interface{}{
				"code":    "AVAILABILITY_NOT_FOUND",
				"message": "Availability slot not found",
			})
		})
		availability.PUT("/:id", func(c echo.Context) error {
			return c.JSON(200, map[string]interface{}{
				"msg":  "Availability slot updated successfully",
				"data": map[string]interface{}{},
			})
		})
		availability.DELETE("/:id", func(c echo.Context) error {
			return c.JSON(200, map[string]interface{}{
				"msg": "Availability slot deleted successfully",
			})
		})
	}

	// Bookings routes
	bookings := api.Group("/bookings")
	{
		bookings.GET("", func(c echo.Context) error {
			return c.JSON(200, map[string]interface{}{
				"msg":  "Bookings retrieved successfully",
				"data": []interface{}{},
			})
		})
		bookings.GET("/:id", func(c echo.Context) error {
			return c.JSON(404, map[string]interface{}{
				"code":    "BOOKING_NOT_FOUND",
				"message": "Booking not found",
			})
		})
		bookings.GET("/client/:clientId", func(c echo.Context) error {
			return c.JSON(200, map[string]interface{}{
				"msg":  "Client bookings retrieved successfully",
				"data": []interface{}{},
			})
		})
	}

	// Assignment routes (placeholder for future implementation)
	assignments := api.Group("/assignments")
	{
		assignments.GET("", func(c echo.Context) error {
			return c.JSON(200, map[string]interface{}{
				"msg":  "Assignments retrieved successfully",
				"data": []interface{}{},
			})
		})
		assignments.GET("/:id", func(c echo.Context) error {
			return c.JSON(404, map[string]interface{}{
				"code":    "ASSIGNMENT_NOT_FOUND",
				"message": "Assignment not found",
			})
		})
		assignments.GET("/:id/adherence", func(c echo.Context) error {
			return c.JSON(200, map[string]interface{}{
				"msg":  "Adherence records retrieved successfully",
				"data": []interface{}{},
			})
		})
		assignments.POST("/:id/adherence", func(c echo.Context) error {
			return c.JSON(201, map[string]interface{}{
				"msg":  "Adherence record created successfully",
				"data": map[string]interface{}{},
			})
		})
	}

	// PT Discovery routes
	discover := api.Group("/discover")
	{
		discover.GET("/pts", func(c echo.Context) error {
			return c.JSON(200, map[string]interface{}{
				"msg":  "Personal trainers retrieved successfully",
				"data": []interface{}{},
			})
		})
	}

	// Client export route  
	api.GET("/clients/:id/export", func(c echo.Context) error {
		format := c.QueryParam("format")
		if format == "" {
			format = "json"
		}
		
		return c.JSON(200, map[string]interface{}{
			"msg": "Data exported successfully",
			"data": map[string]interface{}{
				"export_format": format,
				"exported_at":   time.Now().Format(time.RFC3339),
			},
		})
	})

	// Client bookings route for "me" endpoint
	api.GET("/me/bookings", func(c echo.Context) error {
		return c.JSON(200, map[string]interface{}{
			"msg":  "Client bookings retrieved successfully", 
			"data": []interface{}{},
		})
	})

	// Additional routes for direct resource access
	api.DELETE("/measurements/:measurementId", measurementsHandler.DeleteMeasurement)
	api.DELETE("/notes/:noteId", notesHandler.DeleteNote)

	// Protected routes (with JWT middleware) - for future implementation
	/*
	protected := api.Group("")
	protected.Use(custommiddleware.JWTMiddleware(cfg.JWT.Secret))
	
	// PT routes
	pt := protected.Group("/pt")
	pt.Use(custommiddleware.RequireRole("PT"))
	
	// Programs routes
	programs := protected.Group("/programs")
	
	// Scheduling routes
	scheduling := protected.Group("/scheduling")
	*/

	// Start server
	address := fmt.Sprintf("%s:%s", cfg.Server.Host, cfg.Server.Port)
	log.Printf("Starting server on %s", address)
	log.Fatal(e.Start(address))
}