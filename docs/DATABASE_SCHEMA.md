# Database Schema — ENGLORAY Smart Event Booking System

Database: **Supabase PostgreSQL (Free Tier)** with strict **Row Level Security (RLS)** enabled on all tables.

## Entity Relationship Diagram

```mermaid
erDiagram
    PROFILES ||--o{ BOOKINGS : creates
    PROFILES ||--o{ NOTIFICATIONS : receives
    PROFILES ||--o{ ADMIN_ACTIVITY_LOGS : performs
    CATEGORIES ||--o{ EVENTS : categorizes
    EVENTS ||--o{ BOOKINGS : has
    BOOKINGS ||--o{ NOTIFICATIONS : triggers

    PROFILES {
        uuid id PK
        text full_name
        text username UK
        text email UK
        text phone
        text role "user | admin"
        boolean must_change_password
        timestamptz created_at
    }

    CATEGORIES {
        uuid id PK
        text name UK
        text slug UK
        text description
        text image_url
    }

    EVENTS {
        uuid id PK
        text title
        text slug UK
        uuid category_id FK
        text image_url
        text venue
        text city
        date event_date
        time start_time
        numeric ticket_price
        integer total_seats
        integer available_seats
        text status "draft | active | cancelled | completed"
    }

    BOOKINGS {
        uuid id PK
        text booking_code UK
        uuid user_id FK
        uuid event_id FK
        integer ticket_quantity
        numeric unit_price
        numeric total_amount
        text booking_status "confirmed | cancelled"
        text ticket_status "valid | used | cancelled"
        text qr_token UK
        timestamptz checked_in_at
    }

    NOTIFICATIONS {
        uuid id PK
        uuid user_id FK
        text title
        text message
        text type
        boolean is_read
        uuid related_booking_id FK
        timestamptz created_at
    }

    ADMIN_ACTIVITY_LOGS {
        uuid id PK
        uuid admin_id FK
        text action
        text entity_type
        text entity_id
        jsonb details
        timestamptz created_at
    }
```

## Security Controls
- **No direct client `INSERT` into `bookings` or `notifications`.** All bookings execute through `public.create_booking_atomic()` (`SECURITY DEFINER`, `FOR UPDATE` row lock, server-side price calculation).
- **Ticket verification** runs exclusively through `public.verify_ticket_atomic()` with `public.is_admin()` enforcement.
- **Role escalation prevention:** Users can update only their own non-role profile fields via RLS `WITH CHECK`.
- **Event deletion protection:** RLS blocks deleting any event that already has associated rows in `bookings`.
- **Storage policies:** `event-images` bucket is publicly readable; uploads/deletes require `public.is_admin()`.
