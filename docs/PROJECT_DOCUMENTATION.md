# Project Documentation

## ENGLORAY Smart Event Booking System

### Overview
This project is initialized for the ENGLORAY TECH GROUP full-stack recruitment assessment. It follows a clean, decoupled client-server architecture designed to run entirely on free-tier infrastructure (₹0 budget).

### Architecture Separation

#### Frontend (`client/`)
- `components/common/` — Reusable UI primitives (buttons, modals, loaders, etc.)
- `components/layout/` — Navbar, footer, sidebar, and page shells
- `components/events/` — Event cards, filters, and listings
- `components/booking/` — Booking forms, ticket summaries, and QR views
- `pages/` — Public and authenticated user views
- `admin/` — Admin dashboard and event/booking management views
- `context/` — React context providers
- `hooks/` — Custom React hooks
- `services/` — Axios API client and endpoint wrappers
- `utils/` — Pure helper functions and formatters

#### Backend (`server/`)
- `config/` — Database (MongoDB Atlas) and external service (Cloudinary) configuration
- `controllers/` — Request/response orchestration
- `middleware/` — Authentication, RBAC authorization, validation, and error handling
- `models/` — Mongoose schemas and models
- `routes/` — Express route definitions
- `services/` — Reusable business logic (e.g., QR generation, ticketing)
- `utils/` — Shared backend utilities

### Status
- **Task 01 — Project Initialization:** Completed (folder structure, Vite + React + Tailwind CSS, Express ESM server, health-check endpoint, `.env.example`, `.gitignore`, README, and documentation scaffolding).
