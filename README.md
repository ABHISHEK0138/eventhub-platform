# EventHub — Event Management & Registration Platform

A responsive event-management workspace for organizations to create events, design public landing pages, configure registration fields and ticket categories, publish public event URLs, and manage participants. Built as a take-home assignment implementation for Addon Shareware Private Limited.

> **Implementation note:** the supplied browser preview is a working UI prototype with local demo data (saved in `localStorage`). The Express + Prisma API and PostgreSQL schema are included as the full-stack foundation. The current UI prototype is not yet wired to every API endpoint; do not represent the demo as a production-ready integrated deployment until that integration and the test checklist below are completed.

## Tech stack

- **Frontend:** Vite + vanilla JavaScript + responsive CSS. Kept lightweight so the interface loads quickly and the implementation is easy to explain.
- **Backend:** Node.js + Express 5 REST API.
- **Database:** PostgreSQL with Prisma ORM. Relational modelling fits organization → event → ticket categories → registrations and provides database constraints and transactions.
- **Authentication:** JWT bearer tokens and bcrypt password hashing.
- **Validation/security:** Zod request validation, Helmet, rate limiting, organization-scoped queries, upload type/size limits.
- **Email:** Nodemailer SMTP integration (optional; configured through environment variables).

## Implemented in this starter

### Browser prototype
- Organization dashboard with summary metrics, upcoming events and recent registrations.
- Event list with search, status filter, create/edit wizard, ticket category editor and publish/unpublish actions.
- Landing-page section editor with add/remove/reorder controls and a preview.
- Dynamic registration field editor and a public event page.
- Public registration confirmation with unique demo registration IDs.
- Participant search/filter, participant detail view and CSV export.
- Analytics overview and organization settings screen.
- Responsive desktop, tablet and mobile layouts.
- Demo data persists in browser `localStorage`.

### API and database foundation
- Organization registration, login and current-user endpoints.
- Password hashing, JWT authentication and active-organization checks.
- Organization-scoped dashboard, event CRUD, publish status, participant list and CSV export.
- Public event lookup and free participant registration with ticket and event capacity checks.
- Dynamic page/form configuration stored as JSON.
- Optional confirmation email via SMTP.
- Image upload endpoint restricted to PNG/JPEG/WEBP and 5 MB.

## Local setup

### Prerequisites
- Node.js 20.19+ or 22.12+
- PostgreSQL 14+
- npm

### 1. Install

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and update `DATABASE_URL` and `JWT_SECRET`.

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

### 3. Create database and Prisma client

Create a PostgreSQL database named `eventhub`, then run:

```bash
npm run db:generate
npm run db:migrate -- --name init
npm run db:seed
```

### 4. Start development servers

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:4000/api/health

For a production-style local run:

```bash
npm run build
npm start
```

## Demo workspace

The browser prototype opens directly with sample data; no login is required for the UI preview.

The seeded API organization account is:

- Email: `demo@eventhub.app`
- Password: `EventHub@2026`

Change this password and rotate all secrets before any public deployment.

## Main API routes

| Method | Route | Purpose | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create organization | No |
| POST | `/api/auth/login` | Login | No |
| GET | `/api/auth/me` | Current organization | Yes |
| GET | `/api/dashboard` | Organization metrics | Yes |
| GET/POST | `/api/events` | List/create events | Yes |
| GET/PATCH/DELETE | `/api/events/:id` | Read/update/delete owned event | Yes |
| PATCH | `/api/events/:id/publish` | Change event status | Yes |
| GET | `/api/public/events/:slug` | Public event details | No |
| POST | `/api/public/events/:slug/register` | Register attendee | No |
| GET | `/api/participants` | Organization participants | Yes |
| GET | `/api/participants/export.csv` | Download participant CSV | Yes |
| POST | `/api/uploads` | Upload organization image | Yes |

Send authenticated requests with `Authorization: Bearer <token>`.

## Data model

```text
Organization 1 ─────── * Event
Event        1 ─────── * TicketCategory
Event        1 ─────── * Registration
TicketCategory 1 ──── * Registration
```

- `Organization` owns all events. API queries always scope event reads/updates/deletes by the authenticated `organizationId`.
- `Event.pageConfig` stores landing-page sections, order and visual customization.
- `Event.formConfig` stores dynamic registration field definitions.
- `TicketCategory` stores per-category capacity.
- `Registration.answers` stores custom submitted field values as JSON while core name/email/phone fields remain queryable.

## Important assumptions

1. All ticket prices are zero; ticket categories represent access type and capacity only.
2. Each public event has a unique readable slug.
3. The event's overall capacity and each ticket category's quantity are independent upper limits; a registration must satisfy both.
4. The organization is the tenant boundary. No organization can access another organization's event or participant records through authenticated API routes.
5. Page sections and custom form definitions are JSON-configured to support changes without schema migrations.
6. SMTP is optional in local development. Registration still succeeds if SMTP is not configured; email failures are logged and do not roll back a successful registration.
7. The demo preview uses sample local data; the API/database is a separate integration layer in this iteration.

## Not completed / next implementation priorities

- Wire the browser screens to the API and add organization signup/login UI with protected routes.
- Persist the page builder's theme/font/banner settings and render the exact configuration on the public route.
- Add server-side validation for each configured dynamic field type and enforce required/email/phone rules.
- Add atomic capacity reservation (Prisma transaction/conditional update) to prevent concurrent overbooking.
- Add registration start/end controls, registration close action and per-ticket remaining counts to the organizer UI.
- Add participant filters by ticket/date and event-level registration charts.
- Add robust SMTP templates/retry handling and QR ticket generation.
- Add automated tests (auth, tenant isolation, event CRUD, capacity boundary and public registration).
- Add platform-owner admin roles/panel, organization activation and event takedown.

## Security checklist before deployment

- Set a strong random `JWT_SECRET`; never commit `.env`.
- Use HTTPS and a restricted `CLIENT_ORIGIN`.
- Add CSRF protection if moving to cookie-based authentication; current API uses bearer tokens.
- Add database transaction/locking for capacity checks under concurrent registrations.
- Validate all dynamic form answers against the event's stored schema.
- Add malware scanning and cloud storage for public uploads.
- Add SMTP credentials only in the hosting provider's secret manager.
- Replace demo credentials and sample data.

## Assignment coverage

The UI prototype demonstrates the core organizer journey and visitor registration. The backend covers the core data and API foundation. The end-to-end integration and the items listed under “Not completed” should be finished and tested before submission. The assignment's optional platform-admin panel, QR ticket, drag-and-drop editing, additional templates and charts are stretch goals.
