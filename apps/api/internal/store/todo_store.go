package store

import (
	"errors"
	"strings"
	"sync"
	"time"

	"fullstack-go-scaffold/apps/api/internal/types"
)

var (
	ErrNotFound   = errors.New("todo not found")
	ErrEmptyTitle = errors.New("todo title cannot be empty")
)

// TodoStore is a thread-safe in-memory store for the MVP.
type TodoStore struct {
	mu     sync.RWMutex
	nextID int64
	items  []types.TodoItem
}

func NewTodoStore() *TodoStore {
	now := time.Now().Unix()
	return &TodoStore{
		nextID: 3,
		items: []types.TodoItem{
			{
				Id:        1,
				Title:     "Edit contracts/api/app.api and run pnpm gen",
				Completed: true,
				CreatedAt: now - 3600,
			},
			{
				Id:        2,
				Title:     "Connect TanStack Start to go-zero via @repo/api-client",
				Completed: false,
				CreatedAt: now - 1800,
			},
		},
	}
}

func (s *TodoStore) List() []types.TodoItem {
	s.mu.RLock()
	defer s.mu.RUnlock()

	out := make([]types.TodoItem, len(s.items))
	copy(out, s.items)
	return out
}

func (s *TodoStore) Create(title string) (types.TodoItem, error) {
	trimmed := strings.TrimSpace(title)
	if trimmed == "" {
		return types.TodoItem{}, ErrEmptyTitle
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	item := types.TodoItem{
		Id:        s.nextID,
		Title:     trimmed,
		Completed: false,
		CreatedAt: time.Now().Unix(),
	}
	s.nextID++
	s.items = append([]types.TodoItem{item}, s.items...)
	return item, nil
}

func (s *TodoStore) Toggle(id int64) (types.TodoItem, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	for i := range s.items {
		if s.items[i].Id == id {
			s.items[i].Completed = !s.items[i].Completed
			return s.items[i], nil
		}
	}
	return types.TodoItem{}, ErrNotFound
}

func (s *TodoStore) Delete(id int64) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	for i := range s.items {
		if s.items[i].Id == id {
			s.items = append(s.items[:i], s.items[i+1:]...)
			return nil
		}
	}
	return ErrNotFound
}
