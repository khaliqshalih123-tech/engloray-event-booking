# API Documentation

Base URL (local): `http://localhost:5000/api`

## System

### Health Check
- **Endpoint:** `GET /health`
- **Access:** Public
- **Description:** Confirms the Express API server is running and responsive.

**Sample Response (`200 OK`):**
```json
{
  "success": true,
  "status": "ok",
  "service": "ENGLORAY Smart Event Booking System API",
  "environment": "development",
  "timestamp": "2026-12-12T00:00:00.000Z"
}
```

---

*Additional endpoints (Authentication, Events, Bookings, QR Verification, Admin Management) will be documented here as each module is implemented.*
