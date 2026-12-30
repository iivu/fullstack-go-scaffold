# 架构与约定

## Workspace 与模块职责边界

- `contracts/api/app.api`、`contracts/api/base.api`：单一事实来源，维护 go-zero `.api` 接口契约与通用响应头 `BaseResp`。
- `contracts/openapi/app.json`：由 `.api` 自动生成的 Swagger 2.0 JSON。
- `apps/api/`：Go 模块 `fullstack-go-scaffold/apps/api`。
  - 入口 `apps/api/app.go`：加载 `apps/api/etc/app.yaml`（默认 `0.0.0.0:8888`），启用 CORS（`rest.WithCors()`），注册全局错误处理器与路由。
  - 依赖容器 `apps/api/internal/svc/service_context.go`：`ServiceContext` 持有配置与 `TodoStore`。
  - 数据层 `apps/api/internal/store/todo_store.go`：线程安全的内存 `TodoStore`。
  - 响应与错误 `apps/api/internal/response/response.go`：封装统一成功/错误响应结构。
- `packages/api-client/`（包名 `@repo/api-client`）：由 `packages/api-client/openapi-ts.config.ts` 读取 `contracts/openapi/app.json`，使用 `@hey-api/client-fetch` 插件生成 TypeScript 类型与 Fetch SDK；通过 `packages/api-client/src/index.ts` 统一导出生成内容与 `client`。
- `apps/web/`（包名 `web`）：TanStack Start + Vite 前端应用（默认端口 `3000`），通过 `apps/web/src/lib/api.ts` 配置并重导出 `@repo/api-client`。
- `scripts/`：跨平台（Windows / macOS / Linux）Node.js 编排脚本，封装契约生成、开发启动、构建与校验。
- `deploy/`：Docker 镜像（`Dockerfile.api`、`Dockerfile.web`）与本地编排（`docker-compose.dev.yml`）。

## 契约驱动代码生成链路

`scripts/gen-api.mjs` 按顺序串联 4 个步骤：

1. `goctl api validate` 校验 `contracts/api/app.api`。
2. `goctl api go --style go_zero` 生成 go-zero 服务端代码至 `apps/api`。
3. `goctl api swagger` 生成 Swagger 2.0 JSON 至 `contracts/openapi/app.json`。
4. `pnpm --filter @repo/api-client gen` 调用 `openapi-ts` 生成客户端代码至 `packages/api-client/src/generated/`。

**约束**：不要手动修改自动生成产物（包括 `contracts/openapi/app.json`、`packages/api-client/src/generated/` 及 `apps/api/internal/types/types.go` 等由 `goctl` 维护的文件）。接口变更时应修改 `contracts/api/*.api` 后运行 `pnpm gen`。

## 统一响应与错误处理约定

- **成功响应**：契约通过 `BaseResp`（`code`、`msg`）包装业务 `data`；`apps/api/internal/response/response.go` 中的 `OkBase()` 返回 `CodeOK = 0`、`MsgOK = "ok"`。
- **错误响应**：`apps/api/app.go` 通过 `httpx.SetErrorHandlerCtx(response.ErrorHandlerCtx)` 将错误统一转为 `ErrorResp`（`{ code, msg, data }`）：
  - `*response.CodeError`：HTTP `200`，返回业务 `code` 与 `msg`。
  - `store.ErrEmptyTitle`：HTTP `400`。
  - `store.ErrNotFound`：HTTP `404`。
  - 其他错误：HTTP `500`。

## 前后端通信与环境配置

- **浏览器端**：在 `apps/web/src/lib/api.ts` 中将 `client` 的 `baseUrl` 设为 `''`（相对路径）；开发期由 `apps/web/vite.config.ts` 的 `server.proxy` 将 `/api` 代理到 `http://127.0.0.1:8888`。
- **SSR / 服务端**：在 `apps/web/src/lib/api.ts` 中读取环境变量 `API_BASE_URL`，缺省回退为 `http://127.0.0.1:8888`。容器编排 `deploy/docker-compose.dev.yml` 中将该变量配置为 `http://api:8888`。
