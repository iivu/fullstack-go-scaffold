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

type ToggleLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

// Toggle completion status of a todo item
func NewToggleLogic(ctx context.Context, svcCtx *svc.ServiceContext) *ToggleLogic {
	return &ToggleLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *ToggleLogic) Toggle(req *types.TodoIdReq) (resp *types.ToggleTodoResp, err error) {
	item, err := l.svcCtx.TodoStore.Toggle(req.Id)
	if err != nil {
		return nil, err
	}
	return &types.ToggleTodoResp{
		BaseResp: response.OkBase(),
		Data:     item,
	}, nil
}
