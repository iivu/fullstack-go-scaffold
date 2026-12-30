package store

import (
	"errors"
	"testing"
)

func TestTodoStoreCRUD(t *testing.T) {
	s := NewTodoStore()

	// Seeded items
	initial := s.List()
	if len(initial) != 2 {
		t.Fatalf("expected 2 seeded todos, got %d", len(initial))
	}

	// Empty title validation
	if _, err := s.Create("   "); !errors.Is(err, ErrEmptyTitle) {
		t.Fatalf("expected ErrEmptyTitle, got %v", err)
	}

	// Create
	created, err := s.Create("  Ship MVP  ")
	if err != nil {
		t.Fatalf("unexpected create error: %v", err)
	}
	if created.Title != "Ship MVP" || created.Completed {
		t.Fatalf("unexpected created item: %+v", created)
	}

	// Toggle
	toggled, err := s.Toggle(created.Id)
	if err != nil {
		t.Fatalf("unexpected toggle error: %v", err)
	}
	if !toggled.Completed {
		t.Fatalf("expected toggled item to be completed")
	}

	// Toggle not found
	if _, err := s.Toggle(9999); !errors.Is(err, ErrNotFound) {
		t.Fatalf("expected ErrNotFound on toggle, got %v", err)
	}

	// Delete
	if err := s.Delete(created.Id); err != nil {
		t.Fatalf("unexpected delete error: %v", err)
	}
	if err := s.Delete(created.Id); !errors.Is(err, ErrNotFound) {
		t.Fatalf("expected ErrNotFound on second delete, got %v", err)
	}

	if got := len(s.List()); got != 2 {
		t.Fatalf("expected 2 todos after delete, got %d", got)
	}
}
