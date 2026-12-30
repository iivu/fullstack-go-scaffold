// Code scaffolded by goctl. Safe to edit.
// goctl 1.11.0

package health

import (
	"net/http"

	"fullstack-go-scaffold/apps/api/internal/logic/health"
	"fullstack-go-scaffold/apps/api/internal/svc"
	"github.com/zeromicro/go-zero/rest/httpx"
)

// Health check endpoint
func CheckHandler(svcCtx *svc.ServiceContext) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		l := health.NewCheckLogic(r.Context(), svcCtx)
		resp, err := l.Check()
		if err != nil {
			httpx.ErrorCtx(r.Context(), w, err)
		} else {
			httpx.OkJsonCtx(r.Context(), w, resp)
		}
	}
}
