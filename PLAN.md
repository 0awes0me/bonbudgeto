# Budgeting App — Full-Stack Next.js Plan

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 15 (App Router) |
| **Language** | TypeScript |
| **UI** | shadcn/ui + Tailwind CSS v4 + Recharts (charts) |
| **Database** | SQLite via Prisma ORM |
| **Auth** | NextAuth.js v5 (credentials-based) |
| **Validation** | Zod (shared between API & forms) |
| **Forms** | React Hook Form + Zod resolvers |
| **API** | Next.js Route Handlers (REST, under `/api/v1/`) |

## Database Schema

| Table | Key Fields |
|-------|-----------|
| **User** | id, name, email, passwordHash, createdAt |
| **Category** | id, name, type (INCOME/EXPENSE), icon, color, userId |
| **Transaction** | id, amount, type (INCOME/EXPENSE), description, date, categoryId, userId, createdAt |
| **Budget** | id, categoryId, amount, month (YYYY-MM), userId |

## API Endpoints (`/api/v1/`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register user |
| POST | `/auth/login` | Login |
| GET | `/transactions` | List transactions (filterable by date, type, category) |
| POST | `/transactions` | Create transaction |
| PUT | `/transactions/:id` | Update transaction |
| DELETE | `/transactions/:id` | Delete transaction |
| GET | `/categories` | List categories |
| POST | `/categories` | Create category |
| PUT | `/categories/:id` | Update category |
| DELETE | `/categories/:id` | Delete category |
| GET | `/budgets` | List budgets for a month |
| POST | `/budgets` | Set budget for a category/month |
| PUT | `/budgets/:id` | Update budget |
| DELETE | `/budgets/:id` | Delete budget |
| GET | `/dashboard/summary` | Monthly totals, balance, budget vs actual |

## Pages & UI

| Page | Description |
|------|-------------|
| `/login`, `/register` | Auth pages |
| `/dashboard` | Overview — monthly income/expense summary, balance, charts |
| `/transactions` | Transaction list with filters, add/edit dialog |
| `/categories` | Manage income & expense categories |
| `/budgets` | Set monthly budgets per category, see progress bars |

## Project Structure

```
src/
  app/
    (auth)/login/page.tsx
    (auth)/register/page.tsx
    (app)/dashboard/page.tsx
    (app)/transactions/page.tsx
    (app)/categories/page.tsx
    (app)/budgets/page.tsx
    api/v1/
      auth/[...nextauth]/route.ts
      transactions/route.ts
      transactions/[id]/route.ts
      categories/route.ts
      categories/[id]/route.ts
      budgets/route.ts
      budgets/[id]/route.ts
      dashboard/route.ts
    layout.tsx
  components/
    ui/ (shadcn components)
    layout/ (sidebar, header)
    transactions/ (table, form)
    dashboard/ (charts, summary cards)
    categories/ (list, form)
    budgets/ (list, progress)
  lib/
    prisma.ts
    auth.ts
    validations/ (zod schemas)
  hooks/ (custom React hooks)
  types/ (shared TypeScript types)
prisma/
  schema.prisma
```

---

## Step-by-Step Implementation Plan

### Legend

- **SEQ** = Must be done sequentially (depends on previous step)
- **PAR** = Can be done in parallel with other PAR tasks in the same phase

---

### Phase 1: Project Foundation (SEQ — must be first)

| Step | Task | Type | Details |
|------|------|------|---------|
| 1.1 | Initialize Next.js project | SEQ | `npx create-next-app@latest` with TypeScript, Tailwind, App Router |
| 1.2 | Install core dependencies | SEQ | Prisma, NextAuth, Zod, React Hook Form, Recharts, bcryptjs |
| 1.3 | Initialize shadcn/ui | SEQ | `npx shadcn@latest init` + install base components (button, input, card, dialog, table, toast, dropdown-menu, select, popover, calendar, tabs, badge, progress, separator, sheet, avatar, form, label) |
| 1.4 | Setup Prisma + schema | SEQ | Define all models (User, Category, Transaction, Budget), run initial migration |
| 1.5 | Create Prisma client singleton | SEQ | `src/lib/prisma.ts` |

**Checkpoint:** `npx prisma studio` works, shadcn components render.

---

### Phase 2: Auth + Shared Infrastructure (mixed)

| Step | Task | Type | Details |
|------|------|------|---------|
| 2.1 | Zod validation schemas | PAR | `src/lib/validations/` — auth, transaction, category, budget schemas |
| 2.2 | Shared TypeScript types | PAR | `src/types/` — API response types, shared enums |
| 2.3 | App layout shell | PAR | Sidebar navigation, header, responsive layout (`src/components/layout/`) |
| 2.4 | NextAuth configuration | PAR | `src/lib/auth.ts` — credentials provider, session strategy |
| **--- sync point ---** | | | |
| 2.5 | Auth API routes | SEQ (after 2.4) | Register + login endpoints |
| 2.6 | Auth pages (login/register) | SEQ (after 2.5) | Forms with validation, error handling |
| 2.7 | Auth middleware | SEQ (after 2.5) | Protect `/dashboard`, `/transactions`, `/categories`, `/budgets` routes |

**Checkpoint:** Can register, login, see protected layout shell. Unauthenticated users redirected to login.

---

### Phase 3: Categories (SEQ — needed before transactions)

| Step | Task | Type | Details |
|------|------|------|---------|
| 3.1 | Categories API routes | SEQ | CRUD at `/api/v1/categories` and `/api/v1/categories/[id]` |
| 3.2 | Categories UI | SEQ (after 3.1) | List, add/edit dialog, delete confirmation |
| 3.3 | Seed default categories | SEQ (after 3.1) | Prisma seed script with common income/expense categories |

**Checkpoint:** Can create, edit, delete categories. Defaults seeded.

---

### Phase 4: Transactions + Budgets (PAR — independent of each other)

#### Track A: Transactions (internal SEQ)

| Step | Task | Type | Details |
|------|------|------|---------|
| 4A.1 | Transactions API routes | SEQ | CRUD at `/api/v1/transactions` and `/api/v1/transactions/[id]`, with query filters (date range, type, category) |
| 4A.2 | Transactions UI | SEQ (after 4A.1) | Data table with sorting/filtering, add/edit dialog, date picker, category selector |

#### Track B: Budgets (internal SEQ)

| Step | Task | Type | Details |
|------|------|------|---------|
| 4B.1 | Budgets API routes | SEQ | CRUD at `/api/v1/budgets` and `/api/v1/budgets/[id]`, unique constraint on (categoryId + month + userId) |
| 4B.2 | Budgets UI | SEQ (after 4B.1) | Month selector, budget list with progress bars (spent vs budgeted), add/edit dialog |

**Checkpoint:** Can add income/expenses with categories. Can set monthly budgets and see progress.

---

### Phase 5: Dashboard (SEQ — depends on transactions + budgets)

| Step | Task | Type | Details |
|------|------|------|---------|
| 5.1 | Dashboard summary API | SEQ | `/api/v1/dashboard/summary` — total income, total expenses, balance, category breakdown, budget vs actual |
| 5.2 | Dashboard UI | SEQ (after 5.1) | Summary cards (income/expense/balance), bar chart (daily/monthly spending), pie chart (by category), recent transactions list, budget status overview |

**Checkpoint:** Dashboard shows accurate financial overview with charts.

---

### Phase 6: Polish (PAR — all independent)

| Step | Task | Type | Details |
|------|------|------|---------|
| 6.1 | Loading states | PAR | Skeleton loaders for tables, cards, charts |
| 6.2 | Error handling | PAR | Toast notifications, API error responses, form errors |
| 6.3 | Empty states | PAR | Friendly UI when no transactions/categories/budgets exist |
| 6.4 | Responsive design | PAR | Mobile-friendly sidebar (sheet), tables, forms |
| 6.5 | Dark mode | PAR | Theme toggle using next-themes + shadcn theming |

---

## Parallel Execution Summary

```
Phase 1: [====== 1.1 > 1.2 > 1.3 > 1.4 > 1.5 ======]  (sequential)

Phase 2: [== 2.1 ==]  \
         [== 2.2 ==]   |-- parallel
         [== 2.3 ==]   |
         [== 2.4 ==]  /
                       > [== 2.5 > 2.6 > 2.7 ==]  (sequential)

Phase 3: [== 3.1 > 3.2 > 3.3 ==]  (sequential)

Phase 4: [== 4A.1 > 4A.2 ==]  \
                                |-- parallel tracks
         [== 4B.1 > 4B.2 ==]  /

Phase 5: [== 5.1 > 5.2 ==]  (sequential, after Phase 4)

Phase 6: [== 6.1 ==]  \
         [== 6.2 ==]   |
         [== 6.3 ==]   |-- all parallel
         [== 6.4 ==]   |
         [== 6.5 ==]  /
```
