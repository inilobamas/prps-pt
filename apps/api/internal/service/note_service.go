package service

import (
	"context"
	"fmt"

	"github.com/google/uuid"
	"github.com/prps/api/internal/domain"
	"github.com/prps/api/internal/repo"
)

type NoteService struct {
	queries *repo.Queries
}

func NewNoteService(queries *repo.Queries) *NoteService {
	return &NoteService{
		queries: queries,
	}
}

type CreateNoteRequest struct {
	Content string `json:"content" validate:"required,min=1,max=500"`
}

func (s *NoteService) CreateNote(ctx context.Context, clientID, authorPTID uuid.UUID, req CreateNoteRequest) (*domain.Note, error) {
	note, err := s.queries.CreateNote(ctx, repo.CreateNoteParams{
		ClientID:   clientID,
		AuthorPtID: authorPTID,
		Content:    req.Content,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to create note: %w", err)
	}

	return &domain.Note{
		ID:         note.ID,
		ClientID:   note.ClientID,
		AuthorPTID: note.AuthorPtID,
		Content:    note.Content,
		CreatedAt:  note.CreatedAt,
	}, nil
}

func (s *NoteService) ListNotesByClient(ctx context.Context, clientID uuid.UUID) ([]*domain.Note, error) {
	notes, err := s.queries.ListNotesByClient(ctx, clientID)
	if err != nil {
		return nil, fmt.Errorf("failed to list notes: %w", err)
	}

	result := make([]*domain.Note, len(notes))
	for i, note := range notes {
		result[i] = &domain.Note{
			ID:         note.ID,
			ClientID:   note.ClientID,
			AuthorPTID: note.AuthorPtID,
			Content:    note.Content,
			CreatedAt:  note.CreatedAt,
		}
	}

	return result, nil
}

func (s *NoteService) DeleteNote(ctx context.Context, noteID uuid.UUID) error {
	err := s.queries.DeleteNote(ctx, noteID)
	if err != nil {
		return fmt.Errorf("failed to delete note: %w", err)
	}
	return nil
}