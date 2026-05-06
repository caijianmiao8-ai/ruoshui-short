# ruoshui.fun — 短链接服务

把长链接变短。

## 技术栈

- Next.js 14 (App Router)
- Supabase (Postgres)
- 部署在 Vercel

## 环境变量

```
SUPABASE_URL=
SUPABASE_ANON_KEY=
# 可选:设置后,生成的短链统一用这个域名(管理界面和短链可分离)
SHORT_DOMAIN=
```

## 路由

- `GET /` — 首页表单
- `POST /api/shorten` — 创建短链 `{ url, slug? }` → `{ slug, short }`
- `GET /:slug` — 重定向到原始 URL,记录点击数

## 数据库

`short_links` 表:`slug` (PK), `url`, `created_at`, `clicks`。
`increment_short_link_clicks(p_slug)` RPC 用于增加点击。
