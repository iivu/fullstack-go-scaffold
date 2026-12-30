// Code scaffolded by goctl. Safe to edit.
// goctl 1.11.0

package health

import (
	"context"
	"time"

	"fullstack-go-scaffold/apps/api/internal/response"
	"fullstack-go-scaffold/apps/api/internal/svc"
	"fullstack-go-scaffold/apps/api/internal/types"

	"github.com/zeromicro/go-zero/core/logx"
)

type CheckLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

// Health check endpoint
func NewCheckLogic(ctx context.Context, svcCtx *svc.ServiceContext) *CheckLogic {
	return &CheckLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *CheckLogic) Check() (resp *types.HealthResp, err error) {
	return &types.HealthResp{
		BaseResp: response.OkBase(),
		Data: types.HealthData{
			Status:    "ok",
			Timestamp: time.Now().Unix(),
		},
	}, nil
}
