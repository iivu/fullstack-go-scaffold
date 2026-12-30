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

type DeleteLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

// Delete a todo item by ID
func NewDeleteLogic(ctx context.Context, svcCtx *svc.ServiceContext) *DeleteLogic {
	return &DeleteLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *DeleteLogic) Delete(req *types.TodoIdReq) (resp *types.DeleteTodoResp, err error) {
	if err := l.svcCtx.TodoStore.Delete(req.Id); err != nil {
		return nil, err
	}
	return &types.DeleteTodoResp{
		BaseResp: response.OkBase(),
		Data: types.DeleteTodoData{
			Ok: true,
		},
	}, nil
}
