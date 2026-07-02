# CDAS Portal

> Centralized Delay Analysis System for Vizag Steel Plant (VSP)

A full-stack maintenance portal for capturing equipment delay events, managing equipment master data, and producing delay reports with role-based access.

## Overview

CDAS Portal enables maintenance teams to log delay incidents, filter and export delay reports, and manage equipment and user records through a secure dashboard environment.

## Features

- JWT-based user authentication and session handling
- Role-based authorization for sys_admin and maintenance workflows
- Delay entry with shop, equipment, agency, and duration details
- Delay reporting with filtering, pagination, CSV/Excel export, and print support
- Equipment master management for shop, equipment, and sub-equipment data
- User management for creating and updating system users
- Dashboard metrics and chart data for delay analysis
- Responsive, animated UI built with Next.js and Tailwind CSS

## Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS, Framer Motion, Recharts, GSAP
- **Backend:** Node.js, Express, Prisma ORM, MongoDB
- **Authentication:** JSON Web Tokens (JWT)
- **HTTP Client:** Axios

## Project Structure

```text
VSP/
├── backend/                 # Express API and Prisma backend
│   ├── package.json         # Backend dependencies and scripts
│   ├── prisma/              # Prisma schema
│   │   └── schema.prisma
│   └── src/
│       ├── index.js         # Server entrypoint
│       ├── middleware/
│       │   └── auth.js      # JWT auth and role middleware
│       └── routes/
│           ├── auth.js
│           ├── dashboard.js
│           ├── delays.js
│           ├── equipment.js
│           ├── proposals.js
│           ├── users.js
│           └── workOrders.js
├── frontend/                # Next.js application
│   ├── package.json
│   ├── next.config.ts
│   ├── tsconfig.json
│   └── src/
│       ├── app/
│       │   ├── layout.tsx
│       │   ├── page.tsx
│       │   ├── login/page.tsx
│       │   ├── story-time/page.tsx
│       │   └── maintenance/
│       │       ├── layout.tsx
│       │       ├── page.tsx
│       │       ├── delay-entry/page.tsx
│       │       ├── delay-reports/page.tsx
│       │       ├── equipment-master/page.tsx
│       │       ├── user-management/page.tsx
│       │       └── change-password/page.tsx
│       ├── components/
│       │   ├── KPICard.tsx
│       │   ├── layout/Navbar.tsx
│       │   └── maintenance/
│       │       ├── DelayReportFilters.tsx
│       │       ├── DelayTable.tsx
│       │       └── ChartsView.tsx
│       ├── lib/
│       │   ├── api.ts
│       │   ├── auth-context.tsx
│       │   └── types.ts
│       ├── data/
│       │   └── steelCycle.ts
│       └── globals.css
└── package.json             # Root scripts
```

## Installation

```bash
npm install
npm run setup
```

> `npm run setup` installs backend and frontend dependencies, creates the database schema, and seeds initial data.

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | MongoDB connection string | `mongodb://localhost:27017/vsp` |
| `JWT_SECRET` | Secret used to sign JWT tokens | `your_jwt_secret` |
| `PORT` | Backend server port | `5000` |
| `NEXT_PUBLIC_API_URL` | Frontend API base URL | `http://localhost:5000/api` |

## Running the Project

### Development

```bash
npm run dev
```

Frontend: `http://localhost:3000`
Backend: `http://localhost:5000`

### Frontend only

```bash
cd frontend
npm run dev
```

### Backend only

```bash
cd backend
npm run dev
```

### Build frontend

```bash
cd frontend
npm run build
```

## Usage

1. Open `http://localhost:3000`
2. Login with valid credentials
3. Use the navigation menu to access Home, Story Time, and Maintenance
4. Submit delay entries from the Delay Entry page
5. Review filtered delay records in Delay Reports
6. Manage equipment and users from the Maintenance section
7. Change password from the user settings page

## Screenshots

> Add screenshots here when available.

- `docs/screenshots/homepage.png`
- `docs/screenshots/delay-report.png`
- `docs/screenshots/equipment-master.png`

## API Endpoints

### Authentication

- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/change-password`

### Users

- `GET /api/users`
- `GET /api/users/:id`
- `POST /api/users`
- `PUT /api/users/:id`

### Equipment

- `GET /api/equipment/shops`
- `GET /api/equipment`
- `GET /api/equipment/by-shop`
- `GET /api/equipment/by-equipment`
- `POST /api/equipment`
- `PUT /api/equipment/:id`
- `DELETE /api/equipment/:id`

### Delays

- `POST /api/delays`
- `GET /api/delays`
- `GET /api/delays/export/csv`
- `GET /api/delays/export/excel`

### Dashboard

- `GET /api/dashboard/stats`
- `GET /api/dashboard/charts`

### Health

- `GET /api/health`

## Database Schema

### User

- `empNo`, `password`, `empName`, `dept`, `designation`, `role`, `active`, `isFirstLogin`

### EquipmentMaster

- `shopCode`, `shopDesc`, `eqptCode`, `eqptName`, `subEqptCode`, `subEqptName`

### DelayData

- `shopCode`, `shopDesc`, `eqptCode`, `eqptName`, `subEqptCode`, `subEqptName`, `agency`, `delayFrom`, `delayUpto`, `delayDuration`, `delayDesc`, `enteredBy`, `enteredByName`

## Architecture

CDAS Portal is a split frontend/backend application:

- **Frontend:** Next.js with client-side routing, auth context, API integration, animated cards, and data-driven maintenance pages.
- **Backend:** Express API with Prisma connecting to MongoDB, JWT-based authentication, and authorized routes for maintenance data management.

## Deployment

1. Set environment variables
2. Install dependencies
3. Push Prisma schema and seed data
4. Build frontend
5. Start backend and frontend in production mode

## Performance & Optimization

- Next.js production build for optimized assets
- Lightweight Framer Motion animations
- Server-side filtering for delay reports
- Tailwind CSS utility-first styling

## Security

- JWT authentication for protected API routes
- Authorization middleware for role-based access
- Request validation for required fields
- Demo account restrictions and password validation

## Future Improvements

- Full role-specific menu and permissions for PPM users
- Audit logging for delay and user actions
- Email notifications for critical delays
- CI/CD and automated test coverage
- Accessibility enhancements

## Contributing

1. Fork the repository
2. Create a branch (`feature/your-feature`)
3. Commit and push changes
4. Open a pull request

## License

This repository does not include a license file. Add a `LICENSE` file if a license is required.

## Author

To be filled by author.
