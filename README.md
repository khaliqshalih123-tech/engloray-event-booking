# ENGLORAY Smart Event Booking System

A full-stack event discovery, booking, and QR ticket management platform built for the **ENGLORAY TECH GROUP** recruitment assessment.

## Tech Stack

### Frontend (`client/`)
- **React 19** + **Vite**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router DOM**
- **Axios**
- **Framer Motion**
- **Lucide React**

### Backend (`server/`)
- **Node.js** (ES Modules) + **Express.js**
- **REST API** architecture
- **MongoDB Atlas** + **Mongoose**
- **JWT** & **bcryptjs** (Role-Based Access Control: `user` / `admin`)
- **QRCode**, **Cloudinary**, **Nanoid**
- **Helmet**, **CORS**, **Express Rate Limit**

### Deployment (₹0 Free Tier Architecture)
- **Frontend:** Cloudflare Pages
- **Backend:** Render Free Tier
- **Database:** MongoDB Atlas Free Tier
- **Media Storage:** Cloudinary Free Tier

## Project Structure

```text
engloray-event-booking/
├── client/                 # React + Vite frontend
│   ├── public/
│   │   ├── images/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── layout/
│   │   │   ├── events/
│   │   │   └── booking/
│   │   ├── pages/
│   │   ├── admin/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                 # Node.js + Express backend (ESM)
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── docs/
│   ├── screenshots/
│   ├── API_DOCUMENTATION.md
│   └── PROJECT_DOCUMENTATION.md
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+ (tested with v24.12.0)
- npm 9+

### 1. Environment Variables
Copy the example environment files and fill in your credentials (never commit `.env` files):

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

### 2. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 3. Run Locally

```bash
# Start backend (http://localhost:5000)
cd server
npm run dev

# Start frontend (http://localhost:5173)
cd client
npm run dev
```

### Health Check
Verify the backend is running:
- `GET http://localhost:5000/api/health`

## Documentation
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Project Documentation](docs/PROJECT_DOCUMENTATION.md)

## Security Notes
- Never hardcode secrets, database URIs, or JWT keys.
- All `.env` files are excluded via `.gitignore`.
- Admin authorization and validation will be enforced strictly on the backend.
