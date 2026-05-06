# Healthcare CRM

A comprehensive, HIPAA-aligned Customer Relationship Management system designed for healthcare organizations.

## Architecture

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS + React Query
- **Backend**: Node.js + Express + TypeScript + Prisma ORM
- **Database**: PostgreSQL 15
- **Cache/Queue**: Redis
- **Real-time**: Socket.io
- **Auth**: JWT with RBAC
- **Containerization**: Docker + Docker Compose

## Core Modules

1. **Patient Management** - 360° profiles, medical history, segmentation
2. **Communication Hub** - Multichannel messaging, automated outreach
3. **Appointment & Scheduling** - Self-scheduling, availability, waitlist
4. **Care Coordination** - Task workflows, referral tracking, escalations
5. **Analytics & Reporting** - Engagement metrics, operational KPIs
6. **Billing & Revenue** - Payment reminders, insurance verification
7. **Compliance & Security** - RBAC, audit logging, consent management, encryption

## Quick Start

```bash
# Start all services
docker-compose up -d

# Install dependencies and setup database
cd backend && npm install && npx prisma migrate dev
cd ../frontend && npm install

# Run development servers
# Terminal 1: cd backend && npm run dev
# Terminal 2: cd frontend && npm run dev
```

## Project Structure

```
healthcare-crm/
├── backend/           # Node.js API server
│   ├── src/
│   │   ├── config/    # Configuration & environment
│   │   ├── modules/   # Feature modules
│   │   ├── middleware/# Auth, audit, validation
│   │   ├── utils/     # Helpers, encryption
│   │   └── types/     # TypeScript definitions
│   ├── prisma/        # Database schema & migrations
│   └── tests/         # Test suites
├── frontend/          # React SPA
│   ├── src/
│   │   ├── components/# Reusable UI components
│   │   ├── pages/     # Route pages
│   │   ├── hooks/     # Custom React hooks
│   │   ├── services/  # API clients
│   │   └── stores/    # State management
│   └── public/        # Static assets
├── shared/            # Shared types & utilities
└── docker-compose.yml # Infrastructure orchestration
```

