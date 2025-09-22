# PRPS API - Personal Record Progress System

A comprehensive fitness platform API for **Clients**, **Personal Trainers (PTs)**, and **Gym Owners** built with Go, Echo, PostgreSQL, and sqlc.

## Features

### ✅ EPIC 1 - PT Dashboard: Client Management & Progress Tracking
- ✅ Client CRUD operations
- ✅ Measurement tracking (Body, Strength, Endurance, Custom)
- ✅ Progress notes and feedback
- ✅ Data export (CSV/JSON)

### 🚧 EPIC 2 - PT Program Assignment & Live Modification
- 🔄 Program creation and management
- 🔄 Exercise library
- 🔄 Program assignment to clients
- 🔄 Live program modifications
- 🔄 Adherence tracking

### 🚧 EPIC 3 - PT Scheduling & Booking
- 🔄 PT availability management
- 🔄 Client booking system
- 🔄 Booking status management
- 🔄 Discovery system for unassigned clients

## Tech Stack

- **Language**: Go 1.22+
- **Framework**: Echo v4
- **Database**: PostgreSQL 15+
- **ORM**: sqlc (SQL-first approach)
- **Migrations**: goose
- **Documentation**: Swagger/OpenAPI
- **Containerization**: Docker & Docker Compose

## Project Structure

```
apps/api/
├── cmd/server/           # Application entrypoint
├── internal/
│   ├── config/          # Configuration management
│   ├── domain/          # Domain models and types
│   ├── http/            # HTTP handlers
│   ├── middleware/      # Custom middleware
│   ├── repo/            # Database layer (sqlc generated)
│   └── service/         # Business logic layer
├── infra/db/migrations/ # Database migrations
├── docker-compose.yml   # Local development setup
├── sqlc.yaml           # sqlc configuration
└── Makefile            # Build and development commands
```

## Quick Start

### Prerequisites

- Go 1.22+
- Docker & Docker Compose
- Make (optional, for convenience commands)

### Installation

1. **Clone and navigate to the API directory**:
   ```bash
   cd apps/api
   ```

2. **Install dependencies**:
   ```bash
   go mod download
   ```

3. **Set up environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your preferred settings
   ```

4. **Start the database**:
   ```bash
   make docker-up
   # or
   docker-compose up -d
   ```

5. **Run database migrations**:
   ```bash
   make migrate-up
   # or
   goose -dir infra/db/migrations postgres "postgres://postgres:postgres@localhost:5432/prps?sslmode=disable" up
   ```

6. **Generate sqlc code** (if you modify queries):
   ```bash
   make sqlc-generate
   # or
   sqlc generate
   ```

7. **Run the server**:
   ```bash
   make run
   # or
   go run cmd/server/main.go
   ```

The API will be available at `http://localhost:8080`

## API Documentation

### Swagger UI
Visit `http://localhost:8080/swagger/index.html` for interactive API documentation.

### Available Endpoints (EPIC 1)

#### Clients
- `POST /api/v1/clients` - Create client
- `GET /api/v1/clients` - List clients (paginated)
- `GET /api/v1/clients/{id}` - Get client by ID
- `PUT /api/v1/clients/{id}` - Update client
- `DELETE /api/v1/clients/{id}` - Delete client

#### Measurements
- `POST /api/v1/clients/{id}/measurements` - Add measurement
- `GET /api/v1/clients/{id}/measurements` - List client measurements
- `DELETE /api/v1/measurements/{measurementId}` - Delete measurement

#### Notes
- `POST /api/v1/clients/{id}/notes` - Add note
- `GET /api/v1/clients/{id}/notes` - List client notes
- `DELETE /api/v1/notes/{noteId}` - Delete note

#### Export
- `GET /api/v1/clients/{id}/export?format=csv|json` - Export client data

### Example API Calls

#### Create a Client
```bash
curl -X POST http://localhost:8080/api/v1/clients \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "John Doe",
    "age": 28,
    "gender": "Male",
    "height_cm": 178.5
  }'
```

#### Add a Measurement
```bash
curl -X POST http://localhost:8080/api/v1/clients/{client-id}/measurements \
  -H "Content-Type: application/json" \
  -d '{
    "taken_at": "2025-09-22T00:00:00Z",
    "category": "Body",
    "name": "Weight",
    "value": 78.5,
    "unit": "kg"
  }'
```

#### Export Client Data
```bash
# CSV format
curl "http://localhost:8080/api/v1/clients/{client-id}/export?format=csv" \
  -o client_export.csv

# JSON format
curl "http://localhost:8080/api/v1/clients/{client-id}/export?format=json" \
  -o client_export.json
```

## Database Schema

### Core Tables (EPIC 1)
- `users` - Authentication and user roles
- `clients` - Client profiles
- `measurements` - Progress measurements
- `notes` - PT notes and feedback

### Program Tables (EPIC 2)
- `programs` - Workout programs and templates
- `program_exercises` - Exercises within programs
- `program_assignments` - Client-program assignments
- `session_adjustments` - Live program modifications
- `adherence_logs` - Client adherence tracking

### Scheduling Tables (EPIC 3)
- `availability` - PT availability slots
- `bookings` - Session bookings and status

## Development Commands

```bash
# Start development environment
make dev-setup

# Build the application
make build

# Run tests
make test

# Database operations
make migrate-up          # Apply migrations
make migrate-down        # Rollback last migration
make migrate-create name=migration_name  # Create new migration

# Generate code
make sqlc-generate       # Generate sqlc code

# Docker operations
make docker-up           # Start containers
make docker-down         # Stop containers

# Clean build artifacts
make clean
```

## Configuration

Environment variables (see `.env.example`):

```bash
# Server
SERVER_HOST=localhost
SERVER_PORT=8080

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=prps
DB_SSL_MODE=disable

# JWT (for future authentication)
JWT_SECRET=your-super-secret-jwt-key

# Environment
ENVIRONMENT=development
```

## Architecture

### Hexagonal Architecture
The API follows hexagonal architecture principles:

- **Domain**: Core business models and types
- **Service**: Business logic and use cases
- **Repository**: Data access layer (sqlc generated)
- **HTTP**: Web layer with Echo handlers
- **Middleware**: Cross-cutting concerns

### Database First Approach
We use sqlc for type-safe database operations:

1. Write SQL migrations in `infra/db/migrations/`
2. Write SQL queries in `internal/repo/queries/`
3. Generate Go code with `sqlc generate`
4. Use generated types in services and handlers

## Testing

```bash
# Run all tests
go test ./...

# Run tests with coverage
go test -cover ./...

# Run specific package tests
go test ./internal/service/...
```

## Contributing

### Adding New Features

1. **Database Changes**:
   - Create migration: `make migrate-create name=add_feature`
   - Add SQL queries in `internal/repo/queries/`
   - Generate code: `make sqlc-generate`

2. **Business Logic**:
   - Add domain models in `internal/domain/`
   - Implement services in `internal/service/`
   - Add handlers in `internal/http/`

3. **Documentation**:
   - Add Swagger annotations to handlers
   - Update README if needed

### Code Style

- Follow Go conventions and best practices
- Use meaningful variable and function names
- Add error handling for all operations
- Include Swagger documentation for API endpoints

## Roadmap

### Phase 1: Foundation ✅
- [x] Project setup and database schema
- [x] Client management (EPIC 1)
- [x] Measurement tracking
- [x] Notes and export functionality

### Phase 2: Programs 🚧
- [ ] Program creation and management
- [ ] Exercise library
- [ ] Program assignments
- [ ] Live modifications and adherence

### Phase 3: Scheduling 🚧
- [ ] PT availability management
- [ ] Booking system
- [ ] Notifications
- [ ] Discovery features

### Phase 4: Advanced Features 🔮
- [ ] Analytics and reporting
- [ ] Mobile app integration
- [ ] Payment processing
- [ ] Multi-gym support

## License

MIT License - see LICENSE file for details

## Support

For questions and support:
- 📧 Email: support@prps.app
- 📚 Documentation: Check Swagger UI at `/swagger/`
- 🐛 Issues: Report on GitHub

---

**Status**: EPIC 1 Complete ✅ | EPIC 2 & 3 In Progress 🚧