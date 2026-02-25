# Save API

Backend for Save — an AI-powered personal finance tracker. Provides a RESTful API for managing transactions, categories, budgets, AI-powered receipt scanning, and voice transcription.

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [pnpm](https://pnpm.io/)
- [PostgreSQL](https://www.postgresql.org/)

## Environment Variables

Create a `.env` file in the `server/` directory:

```env
PORT=8000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/save
CLERK_SECRET_KEY=sk_test_...
WEBHOOK_SECRET=whsec_...
OPENAI_API_KEY=sk-...
```

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port. Defaults to `8000` |
| `NODE_ENV` | No | `development` or `production` |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `CLERK_SECRET_KEY` | Yes | Clerk secret key for auth verification |
| `WEBHOOK_SECRET` | Yes | Secret for verifying Clerk webhook signatures |
| `OPENAI_API_KEY` | Yes | OpenAI API key for receipt scanning and voice transcription |
| `AWS_REGION` | No | AWS region for S3 file storage |
| `AWS_BUCKET_NAME` | No | S3 bucket name for file uploads |
| `SMTP_HOST` | No | SMTP server host (for contact form) |
| `SMTP_PORT` | No | SMTP server port |
| `SMTP_USER` | No | SMTP username |
| `SMTP_PASSWORD` | No | SMTP password |
| `EMAIL_FROM` | No | Sender address for outgoing emails |
| `FLW_PUBLIC_KEY` | No | Flutterwave public key (for payments) |
| `FLW_SECRET_KEY` | No | Flutterwave secret key (for payments) |
| `FLW_SECRET_HASH` | No | Flutterwave webhook signature hash |

## Setup

```bash
# Clone the repository
git clone <repository-url>
cd save/server

# Install dependencies
pnpm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your values

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Seed the database (optional — adds sample categories)
pnpm seed

# Start the dev server
pnpm dev
```

The server runs at `http://localhost:8000` by default.

## Build for Production

```bash
pnpm build
pnpm start
```

This compiles TypeScript to `dist/` and runs the compiled output.

## API Endpoints

All routes (except webhooks and the health check) require a valid Clerk JWT in the `Authorization` header.

### Transactions

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/transactions` | List all transactions |
| `GET` | `/transactions/:id` | Get transactions by user |
| `POST` | `/transactions` | Create a transaction |
| `PUT` | `/transactions/:id` | Update a transaction |
| `DELETE` | `/transactions/:id` | Delete a transaction |
| `GET` | `/transactions/summary/:id` | Get transaction summary/analytics |

### Categories

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/categories` | List all categories |
| `GET` | `/categories/:id` | Get categories by user |
| `POST` | `/categories` | Create a category |
| `PUT` | `/categories/:id` | Update a category |
| `DELETE` | `/categories/:id` | Delete a category |

### Budgets

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/budgets/:id` | Get budgets by user |
| `GET` | `/budgets/details` | Get budget details with spending |
| `POST` | `/budgets` | Create a budget |
| `PUT` | `/budgets/:id` | Update a budget |
| `DELETE` | `/budgets/:id` | Delete a budget |

### AI

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/ai` | Scan a receipt image and extract transaction data |
| `POST` | `/ai/voice` | Transcribe voice input into a transaction |

### Subscriptions

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/subscriptions/details` | Get current subscription status |
| `POST` | `/subscriptions/create` | Create a subscription |
| `POST` | `/subscriptions/cancel` | Cancel a subscription |

### Webhooks

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/webhooks/clerk` | Clerk user creation webhook |
| `POST` | `/api/webhooks/flutterwave` | Flutterwave payment webhook |

### Other

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/contact` | Send a contact form message |
| `GET` | `/test` | Health check |

## Third-Party Services

### Clerk (required)

Handles all authentication. You need:

1. A [Clerk](https://clerk.com/) account and application
2. Set `CLERK_SECRET_KEY` in your server `.env` and `VITE_CLERK_PUBLISHABLE_KEY` in the client `.env.local`
3. Configure a webhook in the Clerk dashboard pointing to `<your-server-url>/api/webhooks/clerk` for the `user.created` event. Set `WEBHOOK_SECRET` to the signing secret Clerk provides.

### OpenAI (required for AI features)

Powers receipt scanning (GPT-4 Vision) and voice transcription (Whisper).

1. Get an API key from [OpenAI](https://platform.openai.com/)
2. Set `OPENAI_API_KEY` in your `.env`

### AWS S3 (optional)

Used for storing uploaded files (receipt images, voice recordings). If not configured, file uploads will be processed in-memory without persistent storage.

Set `AWS_REGION` and `AWS_BUCKET_NAME`, and configure AWS credentials via environment variables or IAM roles.

### Flutterwave (optional)

Payment processing for subscription plans. Only needed if you want to monetize with paid subscriptions.

Set `FLW_PUBLIC_KEY`, `FLW_SECRET_KEY`, and `FLW_SECRET_HASH`. Configure the Flutterwave webhook to point to `<your-server-url>/api/webhooks/flutterwave`.

### SMTP (optional)

For the contact form email functionality. Set the `SMTP_*` and `EMAIL_FROM` variables with your mail server credentials.

## Tech Stack

- Node.js + Express
- TypeScript
- Prisma (ORM)
- PostgreSQL
- OpenAI (GPT-4 Vision, Whisper)
- Clerk (authentication)
- Winston (logging)
- Multer (file uploads)

## Project Structure

```
src/
├── ai/            AI tools (receipt scanning, voice transcription)
├── config/        CORS and allowed origins configuration
├── controllers/   Route handlers
├── handlers/      Specialized handlers (health check)
├── helpers/       Error classes and utilities
├── middlewares/   Auth, logging, subscription, and rate limiting middleware
├── routes/        Express route definitions
├── services/      S3 upload service
└── utils/         Logger and email utilities
```

## License

[MIT](../LICENSE)
