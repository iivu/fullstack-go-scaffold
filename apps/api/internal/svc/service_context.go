// Code scaffolded by goctl. Safe to edit.
// goctl 1.11.0

package svc

import (
	"fullstack-go-scaffold/apps/api/internal/config"
	"fullstack-go-scaffold/apps/api/internal/store"
)

type ServiceContext struct {
	Config    config.Config
	TodoStore *store.TodoStore
}

func NewServiceContext(c config.Config) *ServiceContext {
	return &ServiceContext{
		Config:    c,
		TodoStore: store.NewTodoStore(),
	}
}
