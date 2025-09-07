
# next-drizzle-sqlite — Next.js + Drizzle ORM + SQLite (App Router)

一个开箱即跑的最小全栈样例：Next.js 14 App Router + Drizzle ORM（better-sqlite3 驱动）+ SQLite。包含 `/api/todos` 接口与简易前端页面。

## 本地快速开始
```bash
# 1) 进入项目并复制环境变量
cd next-drizzle-sqlite
cp .env.example .env

# 2) 安装依赖
pnpm i

# 3) 生成迁移并执行（会创建 dev.db）
pnpm db:generate
pnpm db:migrate

# 4) 启动开发服务
pnpm dev
# 浏览器打开 http://localhost:3000
```

> 默认使用 SQLite：`DATABASE_URL="./dev.db"`。数据库文件会在项目根目录生成。

## 项目结构
```
app/
  page.tsx                 # 简单的前端页面（添加/展示 todos）
  api/todos/route.ts       # REST API：GET 列表、POST 创建
db/schema.ts               # Drizzle 表结构定义（TypeScript/SQL-first）
db/index.ts                # better-sqlite3 连接 + drizzle 实例
drizzle.config.ts          # 迁移生成配置（dialect/out/credentials）
.env.example               # 环境变量模板
```

## 数据模型（Drizzle）
`db/schema.ts`
```ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

export const todos = sqliteTable('todos', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text('title').notNull(),
  done: integer('done', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})
```

常用脚本：
- 生成迁移：`pnpm db:generate`
- 执行迁移：`pnpm db:migrate`

## API 说明
- `GET /api/todos` → 返回所有 todos（按创建时间倒序）。
- `POST /api/todos` with JSON `{ "title": "xxx" }` → 创建一条 todo。

**示例：**
```bash
curl -s http://localhost:3000/api/todos | jq
curl -s -X POST http://localhost:3000/api/todos \
  -H 'content-type: application/json' \
  -d '{"title":"read docs"}'
```

## 可选：手写 SQL 初始化（SQLite）
若你想不用迁移、直接手建表（不推荐生产环境），可以执行：
```sql
CREATE TABLE IF NOT EXISTS "todos" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "title" TEXT NOT NULL,
  "done" INTEGER NOT NULL DEFAULT 0,
  "created_at" TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);
```

## 切换到 Postgres / MySQL（可选）
- 安装相应驱动（示例：`postgres` 或 `pg` / `mysql2`）。
- 修改 `db/index.ts` 连接方式与 `drizzle.config.ts` 的 `dialect`。
- 更新 schema 后：`pnpm db:generate && pnpm db:migrate`。

**Postgres 连接示例（postgres-js）**
```ts
// db/index.ts (示意)
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

const client = postgres(process.env.DATABASE_URL!)
export const db = drizzle(client, { schema })
```

## 部署要点（阿里云/服务器）
- `better-sqlite3` 适合开发/单机生产；多副本/无状态场景建议用云数据库（Postgres/MySQL）。
- CI/CD：`pnpm i && pnpm db:generate && pnpm db:migrate && pnpm build`。
- 运行：`pnpm start`（确保 `.env` 与数据库已配置/可达）。

## 故障排查
- **better-sqlite3 编译错误**：确保使用 Node LTS；如需本地编译，请安装编译工具链（Xcode / build-essentials）。
- **迁移路径不对**：检查 `drizzle.config.ts` 的 `schema/out` 配置与 `DATABASE_URL`。
- **进程无法写入 dev.db**：确认容器/服务器目录写权限或改用云数据库。
