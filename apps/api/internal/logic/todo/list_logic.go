// Code scaffolded by goctl. Safe to edit.
// goctl 1.11.0

package todo

import (
	"context"

	"fullstack-go-scaffold/apps/api/internal/response"
	"fullstack-go-scaffold/apps/api/internal/svc"
	"fullstack-go-scaffold/apps/api/internal/types"

	"github.com/zeromicro/go-zero/core/logx"
)

type ListLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

// List all todo items
func NewListLogic(ctx context.Context, svcCtx *svc.ServiceContext) *ListLogic {
	return &ListLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *ListLogic) List() (resp *types.ListTodosResp, err error) {
	return &types.ListTodosResp{
		BaseResp: response.OkBase(),
		Data: types.ListTodosData{
			Items: l.svcCtx.TodoStore.List(),
		},
	}, nil
}
