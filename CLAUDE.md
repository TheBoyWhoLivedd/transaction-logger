# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**HitajiSave** — a full-stack personal finance management app. Monorepo with separate `client/` and `server/` directories (no workspace manager — each has its own `pnpm-lock.yaml`).

## Commands

### Client (`client/`)
```bash
pnpm dev          # Vite dev server (default port 5173)
pnpm build        # TypeScript check + Vite production build
pnpm lint         # ESLint for .ts/.tsx files
pnpm preview      # Preview production build
```

### Server (`server/`)
```bash
pnpm dev          # nodemon with ts-node (default port 8000)
pnpm build        # TypeScript compile to ./dist
pnpm start        # Run compiled JS from ./dist/app.js
pnpm lint         # Prettier + ESLint
pnpm seed         # Run prisma/seed.ts
npx prisma migrate dev    # Run Prisma migrations
npx prisma generate       # Regenerate Prisma client
npx prisma studio         # Open Prisma Studio GUI
```

## Architecture

### Client — React + Vite + Redux Toolkit (RTK Query)

- **Import alias**: `@/` maps to `client/src/`
- **Routing**: `createBrowserRouter` in `main.tsx`. Protected routes under `/dash` via `DashLayout` (redirects to Clerk sign-in if unauthenticated)
- **State management**: RTK Query handles all server state. One custom slice: `subscriptionSlice` (modal state). Base API slice at `app/api/apiSlice.ts` injects Clerk JWT via `prepareHeaders`
- **Feature slices**: Each feature (`features/transactions/`, `features/budgets/`, `features/categories/`) has its own `*ApiSlice.ts` using `apiSlice.injectEndpoints()` with `EntityAdapter` for normalized state
- **Cache invalidation**: Tag-based — mutations invalidate tags like `{ type: "Transaction", id: "LIST" }`. Budget mutations also invalidate Transaction tags and vice versa
- **UI components**: shadcn/ui pattern in `components/ui/` (Radix primitives + Tailwind + class-variance-authority). Tables use `@tanstack/react-table`
- **Forms**: React Hook Form + Zod schemas + `zodResolver`
- **Error handling**: `middleware/rtkErrorLogger.ts` intercepts all rejected RTK Query actions and shows toast via `sonner`
- **Styling**: TailwindCSS with `class`-based dark mode, custom color tokens (primary/secondary/danger/success), custom breakpoints (`lt-md`, `md-range`, `gt-md`)

### Server — Express + Prisma + PostgreSQL

- **Entry point**: `src/app.ts` — creates Express app, exports `prisma` singleton
- **Request flow**: `ClerkExpressRequireAuth()` → `attachUserId` middleware (fetches user from DB by clerkId, attaches to `req.user`) → controller
- **Route-controller pattern**: Routes in `routes/`, handlers in `controllers/`. No separate service layer — controllers call Prisma directly
- **Prisma models**: `User`, `Transaction`, `Category`, `Budget`, `BudgetCategory`, `Subscription`. Schema at `prisma/schema.prisma`
- **Key relationships**: User has many Transactions/Categories/Budgets. Budget ↔ Category is many-to-many via `BudgetCategory`. Category name is unique per user (`@@unique([userId, name])`)
- **AI features**: Receipt scanning (OpenAI Vision) and voice transcription (Whisper) in `ai/tools/`. Uses Vercel AI SDK tool calling to extract transaction data and create DB records
- **File uploads**: Multer for multipart handling → S3 upload via `services/s3Service.ts`
- **Webhooks** (mounted before `express.json()` at `/api/webhooks/`): Clerk user creation webhook, Flutterwave payment webhook
- **Subscription/rate limiting**: `subscriptionMiddleware.ts` checks trial (7-day) vs active subscription, applies different rate limits (10 req/day trial, 100 req/day active) on AI routes
- **Error handling**: Custom `AppError` class in `helpers/error.ts` with statusCode/context. Global error handler middleware. Winston logger with daily rotate file transport
- **CORS**: Configured in `config/corsOptions.ts` with allowed origins in `config/allowedOrigins.ts` (production origins via `ALLOWED_ORIGINS` env var)

### Authentication Flow

Clerk handles all auth. Client gets JWT from Clerk session → sent in `Authorization` header → server validates with `ClerkExpressRequireAuth()` → `attachUserId` middleware resolves clerkId to DB user. User creation happens via Clerk webhook (not during login).

### Key Data Flow

Client RTK Query hook → HTTP request with Clerk token → Express middleware chain → Controller → Prisma → PostgreSQL → JSON response → EntityAdapter normalization → React re-render

## Environment Variables

- **Client**: `VITE_API_URL` (server base URL), `VITE_CLERK_PUBLISHABLE_KEY`
- **Server**: `DATABASE_URL` (PostgreSQL connection string), `CLERK_SECRET_KEY`, `AWS_*` (S3 credentials), `OPENAI_API_KEY`, `FLW_SECRET_KEY` (Flutterwave), `SMTP_*` (email), `PORT`, `ALLOWED_ORIGINS` (comma-separated production URLs), `CONTACT_EMAIL` (contact form recipient)
