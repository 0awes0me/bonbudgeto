## User Settings Feature

This document records the implementation of the **User Settings** feature, including schema changes, API endpoints, and UI, so it can serve as long-lived documentation.

---

## Tech Context

- **Framework**: Next.js App Router (`src/app`)
- **Language**: TypeScript
- **Database**: SQLite via Prisma (`prisma/schema.prisma`)
- **Auth**: NextAuth (`src/lib/auth.ts`, `auth()` helper used in API routes)
- **Validation**: Zod (`src/lib/validations`)
- **UI**: shadcn/ui + Tailwind v4

User settings are implemented as:

- A dedicated `UserSettings` Prisma model.
- Authenticated REST endpoints under `/api/v1/settings`.
- A `/settings` page in the authenticated app shell.

---

## Database Schema

### Models

File: `prisma/schema.prisma`

#### `User`

- Extended with an optional one-to-one relation to `UserSettings`:
  - `settings UserSettings?`

#### `UserSettings`

```prisma
model UserSettings {
  id                    String   @id @default(cuid())
  userId                String   @unique
  user                  User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  budgetResetDay        Int?
  recurringIncomesJson  Json?
  geminiApiKeyEncrypted String?
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
}
```

Notes:

- `userId` is unique to enforce a 1:1 relationship between `User` and `UserSettings`.
- `recurringIncomesJson` stores an array of recurring income objects (`RecurringIncome`).
- `geminiApiKeyEncrypted` stores the encrypted Gemini API key.

### Migration

File (generated): `prisma/migrations/20260311143717_add_user_settings/migration.sql`

- Adds the `UserSettings` table with the columns above.
- Adds a unique index on `userId`.

Command used:

- `npx prisma migrate dev --name add_user_settings`

---

## Encryption Strategy (Gemini API Key)

File: `src/lib/crypto.ts`

The Gemini API key is encrypted at rest using AES-256-GCM with a key derived from an environment secret.

- **Env variable**: `GEMINI_KEY_ENCRYPTION_SECRET` (required for encryption/decryption).
- Helpers:
  - `encrypt(value: string): string` – returns a base64-encoded payload containing IV, auth tag, and ciphertext.
  - `decrypt(payload: string): string` – reverses the process and returns the original plaintext.

Implementation details:

- Uses Node’s `crypto` module (`createCipheriv`, `createDecipheriv`).
- Secret key: SHA-256 hash of `GEMINI_KEY_ENCRYPTION_SECRET` produces a 32-byte key for AES-256.
- The API layer **never returns** the decrypted key; it only:
  - Accepts a new key to encrypt and store.
  - Accepts `null` to clear the stored key.
  - Exposes a `hasGeminiApiKey` boolean.

Error handling:

- If `GEMINI_KEY_ENCRYPTION_SECRET` is missing and encryption is required, the settings API responds with `500` and a clear error message.

---

## API Design

Base path: `/api/v1/settings`

File: `src/app/api/v1/settings/route.ts`

All routes:

- Are authenticated using `auth()` from `src/lib/auth`.
- Return data wrapped in `ApiResponse<T>` (`src/types/index.ts`).

### Data Contracts

File: `src/types/index.ts`

#### `RecurringIncome`

```ts
export type RecurringIncome = {
  id: string;
  name: string;
  amount: number;
  dayOfMonth: number;
};
```

#### `UserSettingsDTO`

```ts
export type UserSettingsDTO = {
  budgetResetDay: number | null;
  recurringIncomes: RecurringIncome[];
  hasGeminiApiKey: boolean;
};
```

### Validation (Zod)

File: `src/lib/validations/settings.ts`

- `recurringIncomeSchema`
  - `id`: `string` (non-empty).
  - `name`: `string` (non-empty).
  - `amount`: `number` > 0.
  - `dayOfMonth`: integer between 1 and 31.
- `userSettingsUpdateSchema`
  - `budgetResetDay?`: integer between 1 and 31.
  - `recurringIncomes?`: array of `recurringIncomeSchema`.
  - `geminiApiKey?`: non-empty `string`, empty string (treated as `null`), or `null`.

Exported types:

- `RecurringIncomeInput`
- `UserSettingsUpdateInput`

Re-exported from `src/lib/validations/index.ts` for convenience.

### Helper: DTO Conversion

`src/app/api/v1/settings/route.ts` defines a private helper:

- `toDto(settings)` – converts the Prisma `UserSettings` record (including `recurringIncomesJson` and `geminiApiKeyEncrypted`) into `UserSettingsDTO`:
  - Safely parses `recurringIncomesJson` (treats invalid/null as `[]`).
  - Sets `hasGeminiApiKey` based on whether `geminiApiKeyEncrypted` is non-null.

### Endpoints

#### GET `/api/v1/settings`

- **Auth**: requires `session.user`.
- **Behavior**:
  - Looks up `UserSettings` row by `userId`.
  - If none exists:
    - Creates a default row with:
      - `budgetResetDay = null`
      - `recurringIncomesJson = []`
      - `geminiApiKeyEncrypted = null`
    - Returns DTO for the new record.
  - If it exists:
    - Returns the corresponding `UserSettingsDTO`.
- **Response** (`200`):
  - `ApiResponse<UserSettingsDTO>`.
- **Error responses**:
  - `401`: `{ success: false, error: "Unauthorized" }`.
  - `500`: `{ success: false, error: "Failed to fetch settings" }`.

#### PUT `/api/v1/settings`

- **Auth**: requires `session.user`.
- **Request body**: validated with `userSettingsUpdateSchema`.
- **Behavior**:
  - Parses and validates the JSON body.
  - Computes encrypted Gemini key (if `geminiApiKey` is present):
    - Non-empty string → encrypted and stored.
    - Empty string or `null` → clears stored key.
  - Uses `prisma.userSettings.upsert` on `userId`:
    - `create`: sets initial values for all fields.
    - `update`: selectively updates provided fields only.
  - Returns updated `UserSettingsDTO`.
- **Response** (`200`):
  - `ApiResponse<UserSettingsDTO>`.
- **Error responses**:
  - `400`: validation failure with a human-readable message.
  - `401`: unauthorized.
  - `500`: generic failure or missing encryption secret.

Example request:

```json
{
  "budgetResetDay": 5,
  "recurringIncomes": [
    { "id": "uuid-1", "name": "Salary", "amount": 3000, "dayOfMonth": 1 },
    { "id": "uuid-2", "name": "Freelance", "amount": 500, "dayOfMonth": 15 }
  ],
  "geminiApiKey": "my-secret-key"
}
```

Example response:

```json
{
  "success": true,
  "data": {
    "budgetResetDay": 5,
    "recurringIncomes": [
      { "id": "uuid-1", "name": "Salary", "amount": 3000, "dayOfMonth": 1 },
      { "id": "uuid-2", "name": "Freelance", "amount": 500, "dayOfMonth": 15 }
    ],
    "hasGeminiApiKey": true
  }
}
```

---

## UI & UX: `/settings` Page

### Routing & Layout

- File: `src/app/(app)/settings/page.tsx`
  - Renders `<UserSettingsForm />` inside the authenticated `AppShell`.
- Sidebar navigation:
  - File: `src/components/layout/sidebar.tsx`
  - `navItems` extended with:
    - `{ href: "/settings", label: "Settings", icon: Settings }` from `lucide-react`.

### User Settings Form

File: `src/components/settings/UserSettingsForm.tsx`

Client component that:

- Fetches settings from `/api/v1/settings` on mount.
- Manages local state for:
  - `budgetResetDay`
  - `recurringIncomes`
  - `geminiApiKey` (input only, not persisted in state after save)
  - `hasGeminiApiKey`
- Displays loading skeletons while fetching.
- Uses `sonner` toasts for success/error feedback.

#### Sections

1. **Budget preferences**
   - Field: **Budget reset day**:
     - Implemented using `Select`, `SelectTrigger`, `SelectContent`, `SelectItem`.
     - Options: `Day 1`–`Day 31`.
     - Stored as `number | null` in `UserSettings`.
   - Helper text clarifies that this affects how reports and budgets are grouped.

2. **Recurring incomes**
   - Informational note: currently used for planning/reporting only; no auto-transactions.
   - Button: **Add recurring income**:
     - Appends a new row with:
       - `id`: `uuidv4()`
       - `name`: `""`
       - `amount`: `0`
       - `dayOfMonth`: `1`
   - Table layout using `Table`, `Thead`, `Tbody`, `Tr`, `Th`, `Td`:
     - Columns:
       - Name (`Input`).
       - Amount (`Input type="number"`).
       - Day of month (`Select` 1–31).
       - Remove action (`Button` with `Trash2` icon).
   - Syncs directly to the `recurringIncomes` array sent to the API.

3. **Gemini API key**
   - Input:
     - `type="password"`.
     - Placeholder:
       - If `hasGeminiApiKey` → shows masked text to indicate a key is set.
       - Otherwise → instructs user to enter a key.
   - Status line displays:
     - `"Key set"` or `"No key set"`.
   - **Remove key** button:
     - Sends `PUT /api/v1/settings` with body `{ "geminiApiKey": null }`.
     - Updates `hasGeminiApiKey` in local state based on response.
   - The input value is never pre-filled with the existing key.

4. **Save changes**
   - Primary button at the bottom of the page.
   - On click:
     - Builds payload:
       - `budgetResetDay` only if non-null.
       - `recurringIncomes` always.
       - `geminiApiKey` only if user typed a non-empty string (replaces existing key).
     - Sends `PUT /api/v1/settings`.
     - On success:
       - Updates local state from response.
       - Clears the `geminiApiKey` input.
       - Shows success toast.

---

## Integration Notes & Future Extensions

1. **Budget reset day usage**
   - Future work:
     - Update dashboard and budget queries to respect `budgetResetDay`:
       - Instead of pure calendar months, compute periods starting on the configured day.
     - Likely touch:
       - `/api/v1/dashboard/summary`
       - `/api/v1/budgets`
   - Approach:
     - When computing reporting ranges, adjust the start/end dates based on `UserSettings.budgetResetDay`.

2. **Recurring incomes**
   - Currently:
     - Stored purely as configuration.
     - Intended for future use in projections and summaries.
   - Possible future enhancements:
     - Scheduled job or on-login hook that converts due recurring incomes into real `Transaction` rows.
     - UI indicators when a recurring income is due or overdue.

3. **Gemini API key**
   - Future Gemini-powered endpoints (e.g. `/api/v1/ai/*`) should:
     - Fetch the current user’s `UserSettings`.
     - `decrypt` the `geminiApiKeyEncrypted` before calling Gemini APIs.
     - Handle missing or invalid keys gracefully (`401`/`403` with clear error).

4. **Extensibility**
   - Adding new user-level settings:
     - Extend `UserSettings` model with new fields or store them in a secondary JSON column.
     - Update:
       - `UserSettingsDTO`
       - Validation schema (`userSettingsUpdateSchema`)
       - `/settings` page UI to expose the new fields.

---

## Summary

The User Settings feature introduces:

- A dedicated `UserSettings` Prisma model related 1:1 with `User`.
- Secure storage of the Gemini API key using symmetric encryption.
- A typed, validated `/api/v1/settings` API for reading and updating settings.
- A `/settings` page in the authenticated app where users can manage:
  - Budget reset day.
  - Recurring incomes (name, amount, monthly day).
  - Gemini API key (set/clear, never displayed).

This document should be used as the authoritative reference for how user settings are modeled, persisted, and exposed in the application.

