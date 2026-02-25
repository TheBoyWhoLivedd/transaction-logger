# Save - AI-Powered Personal Finance Manager

A full-stack personal finance management app with AI-powered receipt scanning, voice transaction entry, budgeting, and subscription-based access.

## Features

- **Dashboard** — Summary cards, income vs. expense charts, category breakdowns with multiple chart types
- **Transactions** — Full CRUD with search, pagination, and inline category creation
- **AI Upload** — Scan receipts with OpenAI Vision or dictate transactions via voice (Whisper)
- **Budgets** — Create budgets with custom periods (daily/weekly/monthly/quarterly/yearly/custom), track spending with color-coded progress bars
- **Categories** — Manage spending categories, unique per user
- **Subscriptions** — Free 7-day trial, premium plan via Flutterwave payments
- **Dark/Light Mode** — Class-based theme switching with custom color tokens
- **Responsive** — Desktop dialogs become mobile bottom drawers, adaptive table columns

See [FEATURES.md](FEATURES.md) for detailed feature documentation.

## Tech Stack

### Client
- React 18 + TypeScript + Vite
- Redux Toolkit (RTK Query) for server state
- shadcn/ui (Radix + Tailwind CSS + CVA)
- React Hook Form + Zod validation
- TanStack React Table
- Recharts for data visualization
- Clerk for authentication

### Server
- Node.js + Express + TypeScript
- Prisma ORM + PostgreSQL
- OpenAI (GPT-4o-mini + Whisper) for AI features
- Clerk for auth validation
- Flutterwave for payments
- Multer for file uploads
- Winston for logging
- Nodemailer for emails

## Prerequisites

- **Node.js** >= 18
- **pnpm** (recommended) or npm
- **PostgreSQL** database
- **Clerk** account (for authentication)
- **OpenAI** API key (for AI features)

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/ayesigwa/save.git
cd save
```

### 2. Install dependencies

```bash
# Install both client and server dependencies
cd client && pnpm install && cd ../server && pnpm install && cd ..
```

Or use the root convenience script:
```bash
pnpm install:all
```

### 3. Configure environment variables

```bash
# Client
cp client/.env.example client/.env.local

# Server
cp server/.env.example server/.env
```

Edit both files with your actual credentials. At minimum you need:
- `DATABASE_URL` — PostgreSQL connection string
- `CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` — from your Clerk dashboard
- `VITE_CLERK_PUBLISHABLE_KEY` — same publishable key for the client
- `OPENAI_API_KEY` — for AI features (receipt scanning, voice transcription)

### 4. Set up the database

```bash
cd server
npx prisma migrate dev
npx prisma generate
```

Optionally seed with sample data:
```bash
# First update the userId in prisma/seed.ts with your user's UUID
pnpm seed
```

### 5. Set up Clerk webhook

Create a webhook in your Clerk dashboard pointing to `https://your-server/api/webhooks/clerk` for the `user.created` event. Copy the webhook signing secret to `WEBHOOK_SECRET` in your server `.env`.

### 6. Start development servers

```bash
# Terminal 1 — Server (port 8000)
cd server && pnpm dev

# Terminal 2 — Client (port 5173)
cd client && pnpm dev
```

## Project Structure

```
save/
├── client/                # React + Vite frontend
│   ├── src/
│   │   ├── app/           # Redux store, API base slice
│   │   ├── components/    # Shared UI components (shadcn/ui)
│   │   ├── features/      # Feature modules
│   │   │   ├── budgets/
│   │   │   ├── categories/
│   │   │   ├── contact/
│   │   │   ├── landing/
│   │   │   ├── subscriptions/
│   │   │   └── transactions/
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # Utilities
│   │   └── middleware/    # RTK error logger
│   └── public/
├── server/                # Express + Prisma backend
│   ├── prisma/
│   │   ├── schema.prisma  # Database schema
│   │   ├── migrations/
│   │   └── seed.ts        # Sample data seeder
│   └── src/
│       ├── ai/            # AI tools (receipt scanning, voice)
│       ├── config/        # CORS, allowed origins
│       ├── controllers/   # Route handlers
│       ├── handlers/      # Health check
│       ├── helpers/       # Error classes
│       ├── middlewares/   # Auth, rate limiting, error handling
│       ├── routes/        # Express routes
│       ├── services/      # S3 service
│       └── utils/         # Logger, mailer
├── CLAUDE.md              # AI assistant context
├── FEATURES.md            # Detailed feature documentation
└── package.json           # Root convenience scripts
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
