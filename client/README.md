# Save

AI-powered personal finance tracker. Track transactions, manage budgets, scan receipts with AI, and visualize your spending — all self-hosted.

![Save Screenshot](./src/assets/hero-light.png)

## Features

- Transaction tracking with categories and date filtering
- Budget management with flexible periods (daily, weekly, monthly, quarterly, yearly, custom)
- AI receipt scanning (OpenAI Vision) and voice transaction entry (Whisper)
- Interactive charts and spending breakdowns (area, bar, line, pie, radar)
- Dark mode support
- Responsive design

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [pnpm](https://pnpm.io/)

## Environment Variables

Create a `.env.local` file in the `client/` directory:

```env
VITE_API_URL=http://localhost:8000
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
```

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | No | Server base URL. Defaults to `http://localhost:8000` |
| `VITE_CLERK_PUBLISHABLE_KEY` | Yes | Clerk publishable key from your Clerk dashboard |
| `VITE_FLUTTERWAVE_PUBLIC_KEY` | No | Flutterwave public key (only if using payments) |
| `VITE_PAYMENT_PLAN_ID` | No | Flutterwave payment plan ID (only if using payments) |

## Setup

```bash
# Clone the repository
git clone <repository-url>
cd save/client

# Install dependencies
pnpm install

# Copy and configure environment variables
cp .env.example .env.local
# Edit .env.local with your values

# Start the dev server
pnpm dev
```

The app runs at `http://localhost:5173` by default.

## Build for Production

```bash
pnpm build
```

This runs TypeScript type checking and produces a static build in `dist/`. Deploy to any static hosting provider — Vercel, Netlify, Nginx, Caddy, or any server that can serve static files.

For Nginx, point the root to `dist/` and add a fallback for client-side routing:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

## Tech Stack

- React 18
- Vite
- TypeScript
- TailwindCSS
- Redux Toolkit (RTK Query)
- Clerk (authentication)
- Radix UI / shadcn/ui
- Recharts
- React Hook Form + Zod
- Framer Motion

## Project Structure

```
src/
├── app/           Redux store and base RTK Query API slice
├── assets/        Static images and icons
├── components/    Shared UI components, layout, charts, modals
│   └── ui/        shadcn/ui primitives
├── features/      Feature modules (transactions, budgets, categories, subscriptions, landing, contact)
├── hooks/         Custom React hooks
├── lib/           Utility functions
└── middleware/    RTK Query error logging middleware
```

Each feature module in `features/` contains its own RTK Query API slice and components.

## License

[MIT](../LICENSE)
