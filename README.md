# EventHub – Event Management & Registration Platform

A full-stack web application that enables organizations to create, manage, publish, and monitor events while allowing participants to discover events and register online.

EventHub provides an organization dashboard, event management tools, customizable event landing pages, dynamic registration forms, ticket categories, participant management, and registration tracking.

---

## 1. Project Overview

EventHub is developed as part of the **Event Management & Registration Platform Hiring Assignment** from **Addon Shareware Private Limited**.

The platform is designed around two primary user experiences:

**Organization Portal**
- Register and log in as an organization.
- Create and manage events.
- Customize event landing pages.
- Configure registration forms.
- Create ticket categories and manage capacity.
- Publish events and share public registration links.
- View and manage registered participants.

**Public Participant Portal**
- Open published event pages through public URLs.
- View event information.
- Access the registration experience.
- Submit participant information and select a ticket category.

The project follows a full-stack architecture with a Next.js frontend, Express backend, Prisma ORM, and PostgreSQL database hosted on Supabase.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 |
| Frontend Library | React 19 |
| Language | TypeScript |
| Backend | Node.js |
| Backend Framework | Express.js |
| ORM | Prisma ORM 6.19.3 |
| Database | PostgreSQL |
| Database Hosting | Supabase |
| Authentication | JWT-based authentication |
| Password Security | bcryptjs |
| API Communication | REST APIs |
| Development Environment | Visual Studio Code |
| Runtime | Node.js |

### Architecture

```text
                 EventHub Platform
                         |
             -----------------------
             |                     |
       Organization Portal    Public Event Portal
             |                     |
             -------- Next.js ------
                         |
                    REST APIs
                         |
                   Express.js
                         |
                    Prisma ORM
                         |
                 PostgreSQL
                    Supabase
```

## 3. Implemented Modules

### 3.1 Organization Registration and Login

Organizations can create accounts and access their respective dashboards.

Features:
- Organization registration.
- Organization login.
- Password hashing.
- JWT-based authentication.
- Protected organization routes.
- Organization-specific data access.

Authentication is used to ensure that organizations access their own events and participants rather than other organizations' records.

### 3.2 Organization Dashboard

The organization dashboard provides an overview of event-related information.

Dashboard functionality includes:
- Event overview.
- Access to event management.
- Navigation to participant management.
- Access to event creation and configuration.

### 3.3 Event Management

Organizations can create and manage their events.

Event information includes:
- Event title.
- Event description.
- Event date.
- Event location.
- Event-related details.
- Registration settings.
- Event publication status.

Available event management operations include:
- Create events.
- View event details.
- Edit existing events.
- Manage event configurations.
- Publish events.

### 3.4 Event Landing Page Builder

EventHub includes a landing page builder that allows organizations to customize their public event pages.

The builder supports configurable page content and sections.

Features include:
- Landing page content configuration.
- Section management.
- Enable or disable sections.
- Section customization.
- Design configuration.
- Desktop and mobile preview.
- Saving landing page configuration.

The landing page configuration is stored with the corresponding event using the database's JSON configuration field.

### 3.5 Dynamic Registration Form Builder

Organizations can configure the registration form associated with their events.

Features include:
- Add registration fields.
- Configure field types.
- Manage form fields.
- Select and edit fields.
- Preview the registration form.
- Save form configuration.

Form configuration is associated with the event and stored in the database.

### 3.6 Ticket Categories and Registration Capacity

EventHub supports multiple ticket categories for an event.

Organizations can configure ticket categories and their available quantities.

Features include:
- Create multiple ticket categories.
- Configure ticket quantities.
- Associate registrations with ticket categories.
- Track ticket availability through registration records.

The database maintains ticket category information separately from event and registration records.

### 3.7 Event Publishing and Public URLs

Organizations can publish their events and share public event links.

Features include:
- Publish events.
- Generate and display public event URLs.
- Copy public event URLs.
- Access events through public routes.
- Manage event publication status.

Public event route:

```text
/events/public/[slug]
```

The event slug is used to identify the public event.

### 3.8 Public Event Registration

The public registration functionality is designed to allow participants to register without accessing the organization dashboard.

The backend includes public event API routes:

```http
GET  /api/public/events/:slug
POST /api/public/events/:slug/register
```

The registration workflow is designed to:
- Retrieve public event information.
- Check event publication and registration availability.
- Validate participant information.
- Associate the registration with the selected ticket category.
- Generate a unique registration code.
- Store registration information in PostgreSQL.

**Note:** Complete end-to-end verification of the public registration workflow, including ticket capacity handling and confirmation email delivery, is part of the final testing checklist.

### 3.9 Participant Management

Organizations can view registrations associated with their events.

The participant management page is implemented and retrieves registrations through the backend API.

Features include:
- View participants.
- Retrieve event and ticket category information.
- Organization-specific participant records.
- Search and manage participant information.
- Export participant information to CSV.

Participants API:

```http
GET /api/participants
```

The API retrieves registrations belonging to the authenticated organization's events.

When no registrations exist, the participants page displays an empty state.

### 3.10 Event Details and Editing

Organizations can access individual event details and edit existing event information.

Available pages:

```text
/events/[id]
/events/[id]/edit
```

The event details page provides access to event information and related management features.

The edit page allows organizations to update existing event details.

---

## 4. Application Routes

### Frontend Routes

| Route | Description |
|---|---|
| `/` | Organization login |
| `/register` | Organization registration |
| `/dashboard` | Organization dashboard |
| `/events` | Event listing |
| `/events/new` | Create a new event |
| `/events/[id]` | Event details |
| `/events/[id]/edit` | Edit event |
| `/events/[id]/landing-page` | Landing page builder |
| `/events/[id]/registration-form` | Registration form builder |
| `/events/public/[slug]` | Public event page |
| `/participants` | Participant management |

### Backend API

The Express backend provides REST APIs for authentication, event management, participant management, and public event operations.

Known API endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/participants` | Retrieve organization participants |
| GET | `/api/public/events/:slug` | Retrieve public event information |
| POST | `/api/public/events/:slug/register` | Submit public registration |

Additional authenticated event and authentication endpoints support the frontend modules.

---

## 5. Database Design

EventHub uses PostgreSQL hosted on Supabase, with Prisma ORM managing database access.

The primary database models include:

### Organization

Stores organization account information.

Responsible for:
- Organization identity.
- Login credentials.
- Ownership of events.

### Event

Stores event information and configuration.

Important fields include:
- `id`
- `organizationId`
- `title`
- `slug`
- `status`
- `registrationOpen`
- `registrationStart`
- `registrationEnd`
- `capacity`
- `pageConfig`
- `formConfig`

The `pageConfig` and `formConfig` JSON fields support configurable landing pages and registration forms.

### TicketCategory

Stores ticket categories associated with events.

Important fields include:
- `id`
- `eventId`
- `name`
- `quantity`

### Registration

Stores participant registration information.

Important fields include:
- `id`
- `eventId`
- `ticketCategoryId`
- `registrationCode`
- `participantName`
- `participantEmail`
- `participantPhone`
- `answers`

The registration model supports unique registration codes and additional participant answers.

### Entity Relationship Overview

```text
Organization
     |
     | 1 : Many
     |
    Event
     |
     | 1 : Many
     |
     +-------------------+
     |                   |
TicketCategory       Registration
                         |
                         |
                   Participant Data
```

An organization can own multiple events. An event can have multiple ticket categories and multiple registrations.

---

## 6. Project Folder Structure

The project is organized into frontend and backend applications.

```text
eventhub-platform/
│
├── client/
│   ├── app/
│   │   ├── dashboard/
│   │   ├── events/
│   │   │   ├── new/
│   │   │   ├── public/
│   │   │   └── [id]/
│   │   │       ├── edit/
│   │   │       ├── landing-page/
│   │   │       └── registration-form/
│   │   ├── participants/
│   │   └── register/
│   │
│   └── lib/
│       └── api.ts
│
├── server/
│   └── index.js
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

*This is a high-level representation of the application structure. Additional files and components are present in the actual project.*

---

## 7. Local Development Setup

### Prerequisites

Install the following:

- Node.js (Node.js 24.12.0 was used during development).
- npm.
- Visual Studio Code.
- Git.
- A Supabase account and PostgreSQL database.

### Step 1: Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

Navigate to the project:

```bash
cd eventhub-platform
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the project root.

Configure the required values based on the backend and Prisma configuration.

Example:

```env
PORT=4000

CLIENT_ORIGIN=http://localhost:3000

DATABASE_URL="YOUR_SUPABASE_POSTGRESQL_CONNECTION_STRING"

JWT_SECRET="YOUR_SECURE_RANDOM_SECRET"

SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

**Important:**
- Replace placeholders with your actual configuration.
- Never commit `.env` to GitHub.
- Do not expose database passwords, JWT secrets, or SMTP credentials.
- SMTP variables are optional unless email functionality is enabled.
- Use the connection configuration appropriate for your Supabase pooler and Prisma setup.

### Step 4: Configure Prisma

Generate the Prisma Client:

```bash
npx prisma generate
```

For local development migrations:

```bash
npx prisma migrate dev
```

To inspect the database:

```bash
npx prisma studio
```

### Step 5: Start the Application

Run:

```bash
npm run dev
```

The development command starts the backend and frontend using the project's configured scripts.

### Step 6: Open the Application

| Application | Local URL |
|---|---|
| Next.js Frontend | http://localhost:3000 |
| Express Backend | http://localhost:4000 |

---

## 8. Database Hosting

The project uses **Supabase PostgreSQL**.

Database setup:
1. Create a Supabase project.
2. Configure the PostgreSQL connection.
3. Use the appropriate Supabase connection string in the environment variables.
4. Generate the Prisma Client.
5. Apply database migrations.
6. Verify database connectivity.

During development, the Supabase Session Pooler connection was used because the direct database host connection was not reachable from the development machine.

The existing database is retained for deployment; no database migration to a different hosting provider is required.

---

## 9. Security Considerations

Security measures used or planned in the application include:

- Password hashing.
- JWT-based authentication.
- Protected organization APIs.
- Organization-level data access restrictions.
- Environment-based secrets.
- Server-side API validation.

Production deployment should additionally verify:
- Strong JWT secrets.
- HTTPS-only public access.
- Correct CORS configuration.
- Secure handling of uploaded files.
- Production database access restrictions.
- Proper authorization for every protected operation.

---

## 10. Current Development Status

The following status reflects the development work completed so far. Features requiring final end-to-end testing are identified separately.

| Module | Status |
|---|---|
| Organization registration and login | Implemented |
| Organization dashboard | Implemented |
| Event creation | Implemented |
| Event listing and details | Implemented |
| Event editing | Implemented |
| Landing page builder | Implemented |
| Dynamic registration form builder | Implemented |
| Ticket category configuration | Implemented |
| Event publishing and public URL | Implemented |
| Participant management page | Implemented |
| Participants API | Implemented |
| Supabase PostgreSQL connection | Configured and working |
| Public registration end-to-end | Final verification required |
| Registration capacity edge cases | Final verification required |
| Registration confirmation email | SMTP/end-to-end verification required |
| Production deployment | Pending |
| Platform Admin Panel | Pending – Bonus Module |

---

## 11. Future Enhancements

The following enhancements can extend the platform beyond its core requirements.

### Platform Admin Panel – Bonus

A separate platform administrator interface with:

- Separate platform admin login.
- View all organizations.
- View all events across the platform.
- View total registrations.
- Activate or deactivate organizations.
- Take down reported or inappropriate events.

### Other Potential Enhancements

- Registration confirmation emails.
- QR-code-based participant tickets.
- Advanced analytics.
- Improved participant filtering.
- Registration reports.
- Additional event management capabilities.

These enhancements are not represented as completed functionality unless implemented and tested.

---

## 12. Deployment Plan

The intended deployment architecture is:

| Component | Hosting Platform |
|---|---|
| Next.js Frontend | Vercel |
| Express Backend | Render |
| PostgreSQL Database | Supabase |

### Deployment Steps

1. Push the project to GitHub.
2. Configure the Express backend on Render.
3. Configure production environment variables.
4. Apply production Prisma migrations.
5. Deploy the Next.js application on Vercel.
6. Configure the production API URL.
7. Configure backend CORS for the deployed frontend domain.
8. Test organization authentication.
9. Test event creation and publishing.
10. Test public event registration.
11. Test participant management and CSV export.

The live deployment URL will be added here after deployment.

**Live Application:** Coming soon.

---

## 13. Assessment Objective

EventHub aims to provide a centralized event management and registration platform where organizations can manage the complete event lifecycle, from event creation and customization to publication and participant management.

The project focuses on:
- Practical full-stack development.
- Organization-based access control.
- Dynamic event configuration.
- Database-driven event management.
- Public event registration.
- Responsive user experience.
- Maintainable application architecture.

---

## 14. Author

**Project:** EventHub – Event Management & Registration Platform

**Developed as:** Hiring Assignment

**Organization:** Addon Shareware Private Limited

**Technology:** Next.js, React, TypeScript, Node.js, Express.js, Prisma ORM, PostgreSQL, Supabase.

---

*EventHub – Simplifying Event Creation, Management and Registration.*