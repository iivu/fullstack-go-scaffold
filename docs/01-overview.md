# 项目概览

## 项目目标

`fullstack-go-scaffold` 是一个 **TanStack Start (TypeScript)** + **go-zero (Go)** 的跨语言 Polyglot Monorepo 最小 MVP 脚手架，用于验证单一 API 契约驱动前后端类型与代码同步的协作模式。

## 技术栈基线

以下版本来自仓库配置文件：

- **Go 后端**：`go 1.27.4`（见 `go.work`、`apps/api/go.mod`），Web 框架为 `github.com/zeromicro/go-zero v1.11.0`。
- **TypeScript / 前端**：包管理器 `pnpm@12.30.1`（见 `package.json`）；workspace 依赖由 `pnpm-workspace.yaml` 的 `catalog` 统一管理，核心包括 React 19、`@tanstack/react-start`、`@tanstack/react-router`、Vite 8、TypeScript 5.7、`@hey-api/openapi-ts`。

## 当前实现现状（MVP 范围）

- **接口契约**：定义在 `contracts/api/app.api` 与 `contracts/api/base.api`，包含两个分组：
  - `health`：`GET /api/v1/health`（健康检查）。
  - `todo`：`GET /api/v1/todos`、`POST /api/v1/todos`、`PUT /api/v1/todos/:id/toggle`、`DELETE /api/v1/todos/:id`。
- **后端存储**：使用线程安全的内存存储 `TodoStore`（`apps/api/internal/store/todo_store.go`），启动时内置 2 条示例待办，无持久化数据库。
- **前端页面**：单页入口 `apps/web/src/routes/index.tsx` 展示 API 在线状态并提供 Todo 增删改查交互。

## 后续演进规划（非当前现状）

根据 `README.md` 中的演进方向（尚未实施）：

1. 初期可将 `rpc`、`pkg`、`pb` 等 Go 代码统一收在 `apps/api/` 下，共享 `apps/api/go.mod`，由根目录 `go.work` 负责 IDE 识别与跳转。
2. 当某个服务需要独立升级依赖或由独立团队维护时，再拆出独立 `go.mod`，并在根目录 `go.work` 中新增对应的 `use` 条目。
