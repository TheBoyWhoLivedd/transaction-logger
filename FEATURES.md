# HitajiSave - Features & Functionalities

A personal finance management app with AI-powered data entry, budgeting, and subscription-based access.

---

## Authentication & User Management

- **Provider**: Clerk (OAuth, email/password, social logins)
- **User creation**: Automated via Clerk webhook — when a user signs up in Clerk, a `user.created` webhook fires and creates the user in the PostgreSQL database (verified via Svix signature)
- **Protected routes**: All `/dash/*` routes require authentication. Unauthenticated users are redirected to `/sign-in` with a `redirect_url` param
- **Sign-in / Sign-up pages**: Two-column layout (form left, branded gradient right on desktop). Clerk's prebuilt components handle the auth flow
- **Session handling**: Clerk JWT token sent in `Authorization` header on every API request. Server validates with `ClerkExpressRequireAuth()`, then `attachUserId` middleware resolves the Clerk ID to the database user (with 3 retries and 1-second delay to handle the webhook race condition)

---

## Landing Page

- **Hero section**: "Your AI-powered financial assistant" headline with "Try it free" CTA linking to `/sign-up`
- **Hero image**: Animated dashboard preview with 3D perspective rotation, random glow lines, and SVG sketch animations
- **Header nav**: Log in / Sign up links, mobile hamburger menu
- **Dark mode forced** on landing page with gradient background

---

## Dashboard Overview (`/dash`)

### Date Range Filter
- From/to date picker in the header (only visible on the overview page)
- Defaults to last 30 days
- Persisted in URL search params (`?from=YYYY-MM-DD&to=YYYY-MM-DD`)

### Summary Cards
Three animated count-up cards showing:

| Card | Icon | Color | Value |
|------|------|-------|-------|
| Balance | Piggy bank | Blue | Income minus expenses |
| Income | Arrow up | Green | Total income |
| Expenses | Arrow down | Red | Total expenses |

Each card shows percentage change from the equivalent previous period (e.g., last 30 days vs. the 30 days before that). Formula: `((current - previous) / |previous|) * 100`.

### Transactions Chart
- Switchable between **Area**, **Line**, and **Bar** chart types
- Shows daily income vs. expenses over the selected period
- Missing days filled with zeros
- Empty state: "No data for this period"

### Categories Chart
- Switchable between **Pie**, **Radar**, and **Radial** chart types
- Shows spending breakdown by category (top 3 + "Other" bucket)
- Same empty state handling

---

## Transactions (`/dash/transactions`)

### Transaction List
- **Table columns** (desktop): Description, Amount, Type (Income/Expense), Category name, Actions
- **Table columns** (mobile): Description, Amount, Actions
- **Search**: Filter by description text
- **Pagination**: Server-side, page & size in URL params, default 10 per page
- **Row actions**: Copy ID to clipboard, Edit (opens form dialog), Delete (confirmation modal: "This action cannot be undone")

### Create / Edit Transaction
- Opens as a **dialog** on desktop, **bottom drawer** on mobile
- **Fields**:
  - **Date**: Date picker, cannot be future or before 1900-01-01, defaults to today
  - **Description**: Text input, min 3 characters
  - **Type**: Dropdown — "Income" or "Expense"
  - **Amount**: Number input, min 0
  - **Category**: Searchable combobox — select an existing category **or type a new name to create one inline**. Categories can also be deleted from this combobox
- Date is sent as `MM/DD/YYYY` and parsed to UTC on the server
- Edit mode shows a delete button (trash icon) that opens the confirmation modal

### AI-Powered Upload
Accessed via the gradient "Upload with AI" button (sparkles icon).

#### Images Tab (Receipt Scanning)
1. Drag-and-drop or browse for receipt images (`image/*`)
2. Multiple files supported
3. File list preview in the dialog
4. On upload: files saved to server's `uploads/` directory, then sent to **OpenAI GPT-4o-mini** with vision capabilities
5. AI extracts transactions using tool calling — each extracted transaction is created in the database with amount, date, description, type, and category (matched to user's existing categories or null)
6. Toast feedback: "Uploading Files..." → "Files uploaded successfully"

#### Audio Tab (Voice Transcription)
1. Record audio directly in the browser (WebM, 128kbps, with noise suppression and echo cancellation)
2. Visual waveform during recording
3. Audio preview / playback after recording
4. On upload: audio sent to **OpenAI Whisper-1** for transcription (English), then transcription sent to **GPT-4o-mini** to extract transactions
5. AI interprets loosely — uses today's date if unspecified, assumes "Expense" if unclear, looks for keywords like "spent", "bought", "paid"
6. Toast feedback: "Uploading Audio..." → "Audio uploaded successfully"

#### AI Error Types
- `INVALID_CONTENT`: Image/audio doesn't contain financial data
- `NO_TRANSACTIONS`: No extractable transactions found
- `UNREADABLE_IMAGE` / `UNCLEAR_AUDIO`: Content too unclear to process

---

## Categories (`/dash/categories`)

- **Table columns**: Name, Actions (copy ID, edit, delete)
- **Search**: Filter by name
- **Create / Edit form**: Single field — Name (min 3 characters)
- **Unique constraint**: A user cannot have two categories with the same name
- **Deletion behavior**: When a category is deleted, all transactions linked to it have their `categoryId` set to NULL (not deleted)
- Categories can also be created inline from the Transaction form and Budget form

---

## Budgets (`/dash/budgets`)

### Budget List
- **Grid layout**: 1 column (mobile) → 2 (md) → 3 (lg)
- **Empty state**: Alert card with instructions to create first budget
- **Floating "+" button**: Fixed bottom-right for quick creation

### Budget Card
- **Color-coded progress bar**: Green (< 50%), Yellow (< 80%), Red (>= 80% spent)
- **Header**: Budget name, date range, edit button (hover-visible on desktop)
- **Body**: Spent / Total amounts, progress bar, percentage, remaining balance
- **Click**: Navigate to budget details

### Create / Edit Budget
Dialog on desktop, bottom drawer on mobile.

**Fields**:
- **Name**: Required text input
- **Amount**: Number, min 0
- **Period**: Dropdown — Daily, Weekly, Monthly (default), Quarterly, Yearly, Custom
- **Duration** (Custom only): Number of days
- **Is Recurring** (Custom only): Toggle switch
- **Start Date**: Date picker, defaults to today
- **Categories**: Multi-select with inline category creation (type and enter)

### Budget Period Types & Calculation
The server calculates the "current period" for each budget:

| Period | Current Period Start | Current Period End |
|--------|---------------------|-------------------|
| Daily | Today | Tomorrow |
| Weekly | Original start + (complete weeks elapsed) | Start + 7 days |
| Monthly | Same day-of-month in current month | Same day next month |
| Quarterly | First month of current quarter + original day | Start + 3 months |
| Yearly | Same month/day in current year | Start + 1 year |
| Custom (recurring) | Original start + (periods elapsed x duration) | Start + duration days |
| Custom (non-recurring) | Original start date (fixed) | Start + duration days |

All calculations use UTC at 00:00:00. Month-end edge cases are handled (e.g., Jan 31 → Feb 28).

### Budget Details (`/dash/budgets/details`)
- **Period navigation**: Previous / Next buttons to step through periods (disabled for non-recurring custom budgets)
- **Period display**: Formatted based on type (e.g., "15 Jan 2025 - 14 Feb 2025")
- **Total spent**: Sum of expense transactions in the period matching the budget's categories
- **Transactions table**: Date, Description, Amount, Category, Type — all transactions in the current period

---

## Subscription & Settings (`/dash/settings`)

### Subscription Model
- **Free trial**: 7 days from account creation, no payment required
- **Premium plan**: $4 USD/month via Flutterwave (card, mobile money, USSD)
- **Trial rate limit**: 10 AI requests per 24 hours
- **Active rate limit**: 100 AI requests per 24 hours

### Settings Page
Displays a subscription status card with:

| Status | Badge | Details |
|--------|-------|---------|
| Active | Green "Active" | Plan, start date, next renewal, $4/mo |
| Free Trial | Green "Free Trial" | Start date (account creation), trial end date |
| Cancelled (still active) | Green "Premium (Cancelled)" | Access-until date, renew prompt |
| Inactive | Gray "Inactive" | Upgrade prompt |

**Action buttons**:
- Active → "Cancel Subscription" (red, with warning alert)
- Cancelled → "Renew Subscription"
- Trial / Inactive → "Subscribe" (opens Flutterwave payment)

### Subscription Modal (Paywall)
Triggered throughout the app when a paywall check fails:
- "Upgrade to a paid plan" with feature list (bank syncing, CSV upload, chart types)
- "Upgrade" button

### Payment Flow
1. User clicks Subscribe → Flutterwave payment modal opens
2. Payment completes → client calls `POST /subscriptions/create` with Flutterwave response
3. Server verifies with Flutterwave API, creates subscription record (status: `active`, endDate: +30 days)
4. Cancellation: `POST /subscriptions/cancel` → Flutterwave cancellation API → status set to `cancelled`, `cancelAtPeriodEnd: true`, access continues until endDate
5. Flutterwave webhooks handle subscription lifecycle events (creation, cancellation)

---

## Contact Form (`/dash/contact`)

- **Fields**: Name (min 2 chars), Email (validated), Message (min 10 chars)
- **Submit**: Sends email to address configured via `CONTACT_EMAIL` env var (Nodemailer)
- **Feedback**: Loading toast → success toast + form reset, or error toast

---

## Navigation & Layout

### Header
- Gradient background (fuchsia → indigo, adapts to light/dark theme)
- Logo, navigation links, theme toggle (sun/moon), Clerk user button (avatar + sign-out)
- Welcome message: "Welcome Back, [FirstName]"
- Date filter (overview page only)

### Navigation
**Routes**: Overview, Transactions, Budgets, Categories, Settings, Contact Us

- **Desktop (> 1024px)**: Horizontal button bar with active state
- **Mobile (< 1024px)**: Hamburger menu → left drawer (250px), auto-closes on navigation

### Theme
- **Dark mode** (default) and **Light mode**
- Class-based switching via `next-themes`
- Persisted in `localStorage` (`vite-ui-theme`)

### Responsive Behavior
- Dialogs → bottom drawers on mobile
- Multi-column grids → single column
- Table columns reduced on mobile
- Hover-only actions become always-visible

---

## Data & Caching

### RTK Query Cache
- **Tag-based invalidation**: Mutations invalidate related tags (e.g., creating a transaction invalidates both `Transaction` and `Budget` tags)
- **Polling**: Categories, transactions, and budgets poll every 6 minutes (360,000ms)
- **Normalized state**: `EntityAdapter` used for transactions, categories, and budgets

### URL State
- Pagination: `?page=1&size=10`
- Date filters: `?from=YYYY-MM-DD&to=YYYY-MM-DD`
- Budget details: `?id=X&from=Y&to=Z`

---

## Error Handling

### Client
- Global RTK Query error middleware intercepts all rejected API actions and displays toast notifications via `sonner`
- Inline form validation errors via Zod + React Hook Form
- Confirmation modals for all destructive actions ("This action cannot be undone")

### Server
- Custom `AppError` class with `statusCode`, `isOperational`, and `context`
- Global Express error handler — structured JSON responses with stack traces in development only
- Winston logger with daily rotating file transport (error logs + all logs, 20MB max, 14-day retention, compressed)
- Morgan HTTP request logging piped to Winston

---

## Server Infrastructure

### File Upload
- **Storage**: Local disk (`uploads/` directory) — S3 integration available but inactive
- **Multer config**: UUID-prefixed filenames, 1GB max file size
- **Accepted types**: JPEG, PNG, GIF (images); MPEG, WAV, WebM (audio)

### CORS
- **Production**: Configured via `ALLOWED_ORIGINS` env var (comma-separated)
- **Development**: `localhost:3000`, `localhost:5173-5175`
- Credentials enabled (cookies)

### Deployment
- **Client**: Vite build deployed to Vercel (`vercel.json` present)
- **Server**: TypeScript compiled to `./dist`, runs with `node ./dist/app.js`
- **Database**: PostgreSQL via Prisma ORM
