# Tabibi - Medical SaaS Platform

A multi-tenant SaaS platform for medical cabinet management, built with modern technologies.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, TailwindCSS, TanStack React Query
- **Backend**: NestJS, Prisma ORM, PostgreSQL
- **Validation**: Zod
- **Forms**: React Hook Form

## Project Structure

```
MedicalSaas/
├── apps/
│   ├── web/                    # React frontend (port 3000)
│   │   └── src/
│   │       ├── common/         # Shared components, utils, types
│   │       └── modules/        # Feature modules
│   │           ├── auth/       # Authentication & authorization
│   │           ├── patients/   # Patient management
│   │           ├── appointments/ # Appointments (rendez-vous)
│   │           └── dashboard/  # Dashboard pages
│   └── backend/                # NestJS API (port 4000)
│       ├── prisma/             # Database schema & migrations
│       └── src/
│           ├── common/         # Shared enums, DTOs, constants
│           ├── prisma/         # Prisma service
│           └── modules/        # Feature modules (to be implemented)
├── packages/                   # Shared packages (future)
└── docs/                       # Documentation
```

## Getting Started

### Prerequisites

- Node.js >= 18
- PostgreSQL >= 14

### Installation

```bash
# Install all dependencies
npm install

# Setup backend environment
cp apps/backend/.env.example apps/backend/.env
# Edit apps/backend/.env with your PostgreSQL connection string

# Setup frontend environment (optional)
cp apps/web/.env.example apps/web/.env
```

### Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Create database tables (development)
npm run db:push

# Or run migrations (production)
npm run db:migrate
```

### Development

```bash
# Start both frontend and backend
npm run dev:web      # Terminal 1 - Frontend on http://localhost:3000
npm run dev:backend  # Terminal 2 - Backend on http://localhost:4000

# Or start only frontend (uses mock API)
npm run dev
```

## Features

### Roles

- **Super Admin**: Platform administrator, manages all clients (cabinets)
- **Admin (Doctor)**: Medical cabinet administrator, full access to patient data
- **Secretary**: Appointment management, limited patient data access

### Modules

- **Authentication**: Role-based access control
- **Patients**: CRUD, medical history, administrative info
- **Appointments**: Scheduling, status management, calendar views
- **Dashboard**: Statistics, daily schedule, quick actions
- **Billing**: Invoice management (to be implemented)

## Frontend Architecture

Each module follows a layered architecture:

```
module/
├── api/          # API client (mock or real)
├── types/        # TypeScript interfaces
├── schemas/      # Zod validation schemas
├── transformers/ # DTO to domain model conversion
├── services/     # Business logic
├── hooks/        # React Query hooks
├── components/   # UI components
└── pages/        # Page components
```

## Demo Credentials

| Role        | Email                   | Password |
|-------------|-------------------------|----------|
| Super Admin | superadmin@tabibi.tn    | password |
| Doctor      | medecin@tabibi.tn       | password |
| Secretary   | admin@tabibi.tn         | password |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start frontend |
| `npm run dev:web` | Start frontend |
| `npm run dev:backend` | Start backend |
| `npm run build` | Build all apps |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema to database |
| `npm run db:migrate` | Run database migrations |

## License

Private - All rights reserved
