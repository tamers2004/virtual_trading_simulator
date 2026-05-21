# Stock Trading Platform Simulator

## Stack
- **Frontend:** React 18, Vite 6, TypeScript, Tailwind CSS 3, Recharts
- **Backend:** Node.js (Express), TypeScript, ts-node-dev (hot reload)
- **Auth:** JWT (7-day expiry)
- **DB:** SQLite3 via better-sqlite3 (file-based, `backend/data/trading.db`)
- **Infra:** Docker Compose (Node 20 Alpine, volume-mount hot reload)

## Project structure
```
stock_trading_platform/
├── frontend/                # React + Vite + TS
│   ├── src/
│   │   ├── api/             # Axios client + endpoint wrappers
│   │   ├── components/      # Sidebar, TopBar, AppLayout, ui/
│   │   ├── context/         # AuthContext (signIn, signUp, signOut, user)
│   │   ├── hooks/           # useApi<T>(fetcher, deps)
│   │   ├── pages/           # SignIn, SignUp, Dashboard, TradingTerminal, PortfolioHistory, Leaderboard
│   │   └── types/           # Shared TS interfaces
│   ├── tailwind.config.js
│   └── vite.config.ts       # Proxies /api → backend:3001
├── backend/
│   ├── src/
│   │   ├── db/              # schema.sql, index.ts (better-sqlite3), queries.ts
│   │   ├── middleware/       # JWT authMiddleware, generateToken
│   │   ├── routes/          # auth, stocks, watchlist, portfolio, orders, leaderboard, market
│   │   ├── types/
│   │   ├── seed.ts          # 20 stocks, 15 users, price history, leaderboard data
│   │   └── index.ts         # Express entry on :3001
│   └── data/                # SQLite DB (git-ignored after init)
├── docker-compose.yml
├── initial_plan.md          # Requirements source of truth
├── example-screenshots/     # Reference designs (visual inspiration only)
└── AGENTS.md
```

## Commands

| Context | Command | Description |
|---------|---------|-------------|
| Backend | `npm run dev` | Start ts-node-dev with hot reload on :3001 |
| Backend | `npm run seed` | Seed DB with demo data (idempotent) |
| Frontend | `npm run dev` | Start Vite dev server on :5173 |
| Root | `docker compose up` | Start both services with volume hot reload |

Demo credentials: `demo@example.com` / `password123`

## Key conventions & gotchas

- **Design system:** Tokens in `tailwind.config.js` and `index.css` (`font-data-lg`, `font-data-md`, `font-label-caps`). Dark theme. Inter + JetBrains Mono. 8px grid.
- **Auth flow:** Token stored in `localStorage`, attached via Axios interceptor. `AuthContext` provides `{ user, signIn, signUp, signOut }` to all pages.
- **API routes** all prefixed `/api`. Vite dev proxies `/api` → backend. In Docker, backend port is 3001.
- **Routing:** React Router v6 with `ProtectedRoute` wrapper. Auth pages outside layout; app pages inside `AppLayout` (Sidebar + TopBar).
- **Tables** follow reference: `font-label-caps` headers, `font-data-md` rows, `divide-y divide-outline-variant/30` separators, `hover:bg-surface-container-high`.
- **Seed** is idempotent — checks `SELECT COUNT(*) FROM stocks` before inserting.
- **Tailwind:** v3 is used (not v4) for Node 18 compatibility. Vite config uses `@vitejs/plugin-react` only (no `@tailwindcss/vite`).
- **Order book + trade execution** share a custom CSS grid (`.terminal-grid`) instead of Tailwind's grid.

## Pages
1. **Sign In / Sign Up** — standalone dark cards, no sidebar
2. **Dashboard** — equity area chart, asset allocation, recent moves, watchlist table, market news
3. **Trading Terminal** — custom grid: chart + order book + execution panel + positions/history + recent trades
4. **Portfolio History** — summary bento, holdings table, transaction history with tabs
5. **Leaderboard** — podium (top 3), global rankings table, sticky "Your Rank" bar
