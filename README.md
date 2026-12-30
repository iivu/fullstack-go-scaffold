# fullstack-go-scaffold

**TanStack Start (TypeScript)** + **go-zero (Go)** 跨语言 Polyglot Monorepo 最小 MVP。

## 项目文档

项目架构、契约生成链路、常用命令与已知差异见 [docs/00-index.md](docs/00-index.md)。

## 目录结构

```text
.
├── apps/
│   ├── web/                 # TanStack Start (前端 + SSR，端口 3000)
│   └── api/                 # Go 模块根目录（端口 8888，后续可内收 rpc / pkg / pb）
│       ├── go.mod
│       ├── go.sum
│       └── ...
├── contracts/
│   ├── api/app.api          # 单一事实来源：go-zero API 契约
│   └── openapi/app.json     # 由 .api 自动生成的 Swagger 2.0 JSON
├── packages/
│   └── api-client/          # 由 OpenAPI 自动生成的 TS 类型与 Fetch SDK (@repo/api-client)
├── deploy/
│   ├── Dockerfile.api
│   ├── Dockerfile.web
│   └── docker-compose.dev.yml
├── scripts/
│   ├── utils.mjs            # 跨平台共享工具（支持 Windows / macOS / Linux）
│   ├── gen-api.mjs          # 一键同步契约 -> Go 代码 + OpenAPI + TS 客户端
│   ├── dev.mjs              # 跨平台启动前后端（含增量编译 bin/api 与健康检查等待）
│   ├── build.mjs            # 构建生产产物
│   └── check.mjs            # Go vet / test + TS typecheck
├── go.work                  # Go Workspace 入口（use ./apps/api，便于 IDE 识别）
├── pnpm-workspace.yaml      # TS Workspace 配置（含 catalog 统一依赖版本）
└── package.json             # 跨平台统一命令入口
```

## 快速开始

### 1. 安装依赖

```bash
cd apps/api && go mod tidy && cd ../..
pnpm install
```

### 2. 常用命令（跨平台：Windows PowerShell/CMD、macOS、Linux）

```bash
pnpm gen      # 校验 .api 并一键重新生成 go-zero 代码、OpenAPI 和 @repo/api-client
pnpm dev      # 同时启动 go-zero API (:8888) 与 TanStack Start (:3000)
pnpm test     # 运行 Go 单元测试
pnpm check    # 运行 go vet + go test + TS typecheck
pnpm build    # 构建生产产物（bin/api 与 apps/web）
```

### 3. 单端开发

```bash
pnpm dev:api  # 仅启动 go-zero（Windows 输出 bin/api.exe）
pnpm dev:web  # 仅启动 TanStack Start（/api 自动代理到 127.0.0.1:8888）
```

## 后续演进

1. 初期可将 `rpc`、`pkg`、`pb` 等 Go 代码统一收在 `apps/api/` 下，共享 `apps/api/go.mod`，根目录 `go.work` 负责 IDE 识别与跳转。
2. 当某个服务需要独立升级依赖或由独立团队维护时，拆出独立 `go.mod`，并在根目录 `go.work` 中新增一条 `use ./path/to/service` 即可。
