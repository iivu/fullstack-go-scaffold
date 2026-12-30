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

type CreateLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

// Create a new todo item
func NewCreateLogic(ctx context.Context, svcCtx *svc.ServiceContext) *CreateLogic {
	return &CreateLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *CreateLogic) Create(req *types.CreateTodoReq) (resp *types.CreateTodoResp, err error) {
	item, err := l.svcCtx.TodoStore.Create(req.Title)
	if err != nil {
		return nil, err
	}
	return &types.CreateTodoResp{
		BaseResp: response.OkBase(),
		Data:     item,
	}, nil
}
