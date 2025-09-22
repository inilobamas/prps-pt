.PHONY: build run test clean migrate-up migrate-down migrate-create sqlc-generate docker-up docker-down

# Build the application
build:
	go build -o bin/server cmd/server/main.go

# Run the application
run:
	go run cmd/server/main.go

# Run tests
test:
	go test -v ./...

# Clean build artifacts
clean:
	rm -rf bin/

# Database migrations
migrate-up:
	goose -dir infra/db/migrations postgres "$(DB_DSN)" up

migrate-down:
	goose -dir infra/db/migrations postgres "$(DB_DSN)" down

migrate-create:
	goose -dir infra/db/migrations create $(name) sql

# Generate sqlc code
sqlc-generate:
	sqlc generate

# Docker commands
docker-up:
	docker-compose up -d

docker-down:
	docker-compose down

# Development setup
dev-setup: docker-up migrate-up sqlc-generate
	@echo "Development environment ready!"

# Environment variables for local development
export DB_DSN=postgres://postgres:postgres@localhost:5432/prps?sslmode=disable