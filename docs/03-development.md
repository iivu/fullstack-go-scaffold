# 开发与验证指南

## 前置环境与依赖安装

- **Go**：`go.work` 与 `apps/api/go.mod` 声明 `go 1.27.4`。
- **Node.js & pnpm**：`package.json` 声明 `packageManager: "pnpm@12.30.1"`。
- **goctl**：仅在运行 `pnpm gen` 同步 `.api` 契约时需要本机安装 `goctl`。

安装依赖：

```bash
cd apps/api && go mod tidy && cd ../..
pnpm install
```

## 核心命令

以下脚本定义在根目录 `package.json`，实现位于 `scripts/`：

| 命令 | 实现脚本 | 说明 |
| --- | --- | --- |
| `pnpm gen` | `scripts/gen-api.mjs` | 校验 `contracts/api/app.api` 并同步生成 Go 代码、OpenAPI 与 `@repo/api-client` |
| `pnpm gen:client` | `packages/api-client/package.json` | 仅基于现有 `contracts/openapi/app.json` 重新生成 TS 客户端 |
| `pnpm dev` | `scripts/dev.mjs` | 增量编译 `bin/api`（Windows 为 `bin/api.exe`）并启动后端（`:8888`），轮询 `http://127.0.0.1:8888/api/v1/health`（最多 15 秒）后启动前端（`:3000`） |
| `pnpm dev:api` | `scripts/dev.mjs api` | 仅增量编译并启动 go-zero API |
| `pnpm dev:web` | `scripts/dev.mjs web` | 仅启动 TanStack Start 开发服务器 |
| `pnpm test` | `scripts/check.mjs test` | 在 `apps/api` 执行 `go test -v ./...` |
| `pnpm check` | `scripts/check.mjs` | 依次执行 `go vet ./...`、`go test ./...` 与 `pnpm -r typecheck` |
| `pnpm typecheck` | `package.json` | 在所有 TS workspace 包执行 `typecheck`（`tsc --noEmit`） |
| `pnpm build` | `scripts/build.mjs` | 强制重新构建 `bin/api` 并执行前端生产构建 |
| `pnpm build:web` | `package.json` | 仅执行 `apps/web` 的生产构建 |

API 增量编译逻辑位于 `scripts/utils.mjs` 的 `ensureApiBuilt`，通过比对 `apps/api` 下 `.go`、`go.mod`、`go.sum` 的修改时间决定是否重建。

## 容器与部署配置（现状）

- `deploy/Dockerfile.api`：多阶段构建 Go API 二进制并复制 `apps/api/etc`，暴露端口 `8888`，启动命令为 `./api -f etc/app.yaml`。
- `deploy/Dockerfile.web`：使用 `node:22-alpine` 与 `corepack enable`，执行 `pnpm install --frozen-lockfile` 与 `pnpm --filter web build`，暴露端口 `3000`。
- `deploy/docker-compose.dev.yml`：编排 `api`（`8888:8888`）与 `web`（`3000:3000`），并为 `web` 注入环境变量 `API_BASE_URL: "http://api:8888"`。

## 已知配置差异与待确认事项

- **Docker API 构建镜像 Go 版本差异（待确认）**：`deploy/Dockerfile.api` 构建阶段使用 `golang:1.25-alpine`，但 `go.work` 与 `apps/api/go.mod` 声明 `go 1.27.4`，且 `apps/api/internal/response/response.go` 使用了 `errors.AsType`（需 Go 1.26+）。容器构建未验证，可能因基础镜像版本偏低失败；待确认是否需要升级 `deploy/Dockerfile.api` 的构建镜像版本。
- **Web 生产构建输出目录差异（待确认）**：`deploy/Dockerfile.web` 与 `apps/web/package.json` 的 `start` 脚本引用 `.output/server/index.mjs`，而 `.gitignore` 同时忽略 `apps/web/.output/` 与 `apps/web/dist/`（当前工作区存在 `apps/web/dist/`）。TanStack Start + Vite 8 实际生产构建产物路径本次未验证，待确认。
- **验证状态说明**：本次文档初始化仅基于代码与配置整理，**未验证**运行 `pnpm gen`、`pnpm check`、`pnpm build` 或 Docker 镜像构建。
