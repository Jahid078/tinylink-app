# TinyLink - URL Shortener Assignment

TinyLink is a minimal **bit.ly-style** URL shortener built with:

- **Next.js 14 (App Router)**
- **Tailwind CSS**
- **Postgres** (Neon / Railway / Render etc.)
- Hosted on e.g. **Vercel + Neon**

It is designed to follow the assignment spec:

- `/:code` → 302 redirect + click counting
- `/code/:code` → Stats page for a single link
- `/` → Dashboard with list, create, delete, search
- `/healthz` → Health check endpoint
- REST API under `/api/links`

---

## Features

### Core

- Create short links with:
  - **Target URL**
  - Optional **custom code** `[A-Za-z0-9]{6,8}`
- Codes are **globally unique**:
  - Duplicate returns **409** from `POST /api/links`
- Redirect:
  - `GET /:code` → **302 redirect** to original URL
  - Increments `total_clicks`, updates `last_clicked_at`
- Delete:
  - `DELETE /api/links/:code`
  - After deletion, `/:code` returns **404**

### Dashboard (`/`)

- Table of all links:
  - Short code
  - Target URL (truncated)
  - Total clicks
  - Last clicked time
  - Actions: **Copy, Stats, Open, Delete**
- Create form:
  - Validates URL using `new URL(...)`
  - Validates custom code with regex `[A-Za-z0-9]{6,8}`
  - Inline error and success messages
  - Submit button disabled while loading
- Search:
  - Filter by code or URL (client side)
- States:
  - Loading, empty, error, success

### Stats Page (`/code/:code`)

- Show:
  - Full short URL
  - Target URL
  - Total clicks
  - Last clicked
  - Created at
  - Raw JSON (for debugging / clarity)
- Link back to Dashboard

### Healthcheck (`/healthz`)

- `GET /healthz` returns:

```json
{
  "ok": true,
  "version": "1.0",
  "uptimeSeconds": 123,
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

---

## API Endpoints

### `POST /api/links`

Create a new short link.

**Request JSON:**

```json
{
  "url": "https://example.com/docs",
  "code": "docs123"
}
```

- `code` is optional. If omitted, a random code is generated.
- URL is validated (must be http/https).
- Custom code is validated against `[A-Za-z0-9]{6,8}`.

**Responses:**

- `201` on success – returns link object
- `400` if invalid URL or code
- `409` if code already exists
- `500` on server error

### `GET /api/links`

List all links.

**Response:**

```json
[
  {
    "code": "docs123",
    "targetUrl": "https://example.com/docs",
    "totalClicks": 10,
    "lastClickedAt": "2025-01-01T12:00:00.000Z",
    "createdAt": "2025-01-01T10:00:00.000Z"
  }
]
```

### `GET /api/links/:code`

Get stats for a single code.

- `200` with link JSON
- `404` if not found

### `DELETE /api/links/:code`

Delete a link.

- `200` with `{ ok: true, code: "..." }`
- `404` if not found

### `GET /:code`

Redirect endpoint.

- If code exists:
  - **302 redirect** to `target_url`
  - Click count incremented, last_clicked_at updated
- If not found:
  - `404` with "Not Found" body

---

## Database

Simple schema:

```sql
CREATE TABLE IF NOT EXISTS links (
  id SERIAL PRIMARY KEY,
  code VARCHAR(8) UNIQUE NOT NULL,
  target_url TEXT NOT NULL,
  total_clicks INTEGER NOT NULL DEFAULT 0,
  last_clicked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

Run using:

```bash
psql "$DATABASE_URL" -f schema.sql
```

---

## Environment Variables

Copy `.env.example` → `.env.local` and set:

```env
DATABASE_URL=postgres://user:password@host:5432/dbname
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

For deployment (e.g. Vercel + Neon):

- `DATABASE_URL` → Neon connection string
- `NEXT_PUBLIC_BASE_URL` → hosted URL, e.g. `https://tinylink-demo.vercel.app`

---

## Running Locally

```bash
npm install
npm run dev
# visit http://localhost:3000
```

---

## Notes for Reviewers / Interviewers

- All routes use the paths specified in the assignment for easy automated testing.
- URL validation & code validation are implemented both on **frontend** and **backend**.
- Click tracking is done in the redirect route via an `UPDATE` query.
- The UI is intentionally minimal but aims to be:
  - Responsive
  - Readable
  - Clear in empty / loading / error states
  - Easy to reason about for a take-home assignment
