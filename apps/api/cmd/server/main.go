package main

import (
	"database/sql"
	"fmt"
	"log"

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

	// Initialize handlers
	clientsHandler := http.NewClientsHandler(clientService)
	measurementsHandler := http.NewMeasurementsHandler(measurementService)
	notesHandler := http.NewNotesHandler(noteService)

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

	// API routes
	api := e.Group("/api/v1")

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