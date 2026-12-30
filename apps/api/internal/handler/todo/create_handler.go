// Code scaffolded by goctl. Safe to edit.
// goctl 1.11.0

package todo

import (
	"net/http"

	"fullstack-go-scaffold/apps/api/internal/logic/todo"
	"fullstack-go-scaffold/apps/api/internal/svc"
	"fullstack-go-scaffold/apps/api/internal/types"
	"github.com/zeromicro/go-zero/rest/httpx"
)

// Create a new todo item
func CreateHandler(svcCtx *svc.ServiceContext) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req types.CreateTodoReq
		if err := httpx.Parse(r, &req); err != nil {
			httpx.ErrorCtx(r.Context(), w, err)
			return
		}

		l := todo.NewCreateLogic(r.Context(), svcCtx)
		resp, err := l.Create(&req)
		if err != nil {
			httpx.ErrorCtx(r.Context(), w, err)
		} else {
			httpx.OkJsonCtx(r.Context(), w, resp)
		}
	}
}
