-- ENGLORAY Smart Event Booking System
-- Migration 01: Core Schema, Constraints, Indexes, Triggers & Atomic RPC Functions
-- Zero-cost Supabase PostgreSQL architecture

create extension if not exists "pgcrypto";

-- =====================================================================
-- 1. PROFILES
-- =====================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  username text unique,
  email text not null unique,
  phone text,
  role text not null default 'user' check (role in ('user', 'admin')),
  must_change_password boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_username on public.profiles(username);

-- =====================================================================
-- 2. CATEGORIES
-- =====================================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(trim(name)) >= 2),
  slug text not null unique,
  description text,
  image_url text,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- 3. EVENTS
-- =====================================================================
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 3),
  slug text not null unique,
  description text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  image_url text,
  venue text not null,
  city text not null,
  event_date date not null,
  start_time time not null,
  end_time time,
  ticket_price numeric(10, 2) not null check (ticket_price >= 0),
  total_seats integer not null check (total_seats > 0),
  available_seats integer not null check (available_seats >= 0),
  status text not null default 'active' check (status in ('draft', 'active', 'cancelled', 'completed')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_available_lte_total check (available_seats <= total_seats)
);

create index if not exists idx_events_category on public.events(category_id);
create index if not exists idx_events_city on public.events(city);
create index if not exists idx_events_date on public.events(event_date);
create index if not exists idx_events_status on public.events(status);

-- =====================================================================
-- 4. BOOKINGS
-- =====================================================================
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  event_id uuid not null references public.events(id) on delete restrict,
  ticket_quantity integer not null check (ticket_quantity >= 1 and ticket_quantity <= 10),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  total_amount numeric(10, 2) not null check (total_amount >= 0),
  booking_status text not null default 'confirmed' check (booking_status in ('confirmed', 'cancelled')),
  ticket_status text not null default 'valid' check (ticket_status in ('valid', 'used', 'cancelled')),
  qr_token text not null unique,
  checked_in_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bookings_user on public.bookings(user_id);
create index if not exists idx_bookings_event on public.bookings(event_id);
create index if not exists idx_bookings_code on public.bookings(booking_code);
create index if not exists idx_bookings_qr_token on public.bookings(qr_token);

-- =====================================================================
-- 5. NOTIFICATIONS
-- =====================================================================
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'info' check (type in ('info', 'booking', 'ticket', 'admin', 'cancellation', 'system')),
  is_read boolean not null default false,
  related_booking_id uuid references public.bookings(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_unread on public.notifications(user_id, is_read);
create index if not exists idx_notifications_created on public.notifications(created_at desc);

-- =====================================================================
-- 6. ADMIN ACTIVITY LOGS
-- =====================================================================
create table if not exists public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_logs_created on public.admin_activity_logs(created_at desc);

-- =====================================================================
-- 7. UPDATED_AT TRIGGER
-- =====================================================================
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
for each row execute function public.handle_updated_at();

drop trigger if exists trg_events_updated_at on public.events;
create trigger trg_events_updated_at before update on public.events
for each row execute function public.handle_updated_at();

drop trigger if exists trg_bookings_updated_at on public.bookings;
create trigger trg_bookings_updated_at before update on public.bookings
for each row execute function public.handle_updated_at();

-- =====================================================================
-- 8. HELPER: IS_ADMIN() (SERVER-SIDE AUTHORIZATION CHECK)
-- =====================================================================
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- =====================================================================
-- 9. AUTO-CREATE PROFILE ON SUPABASE AUTH SIGNUP
-- Always assigns role = 'user' (never allows self-promotion to admin!)
-- =====================================================================
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    nullif(trim(new.raw_user_meta_data->>'phone'), ''),
    'user'
  )
  on conflict (id) do nothing;

  -- Welcome notification for the new user
  insert into public.notifications (user_id, title, message, type)
  values (
    new.id,
    'Welcome to ENGLORAY!',
    'Your account is ready. Explore live events and reserve your instant QR passes.',
    'system'
  );

  -- Notify all admins about the new user registration
  insert into public.notifications (user_id, title, message, type)
  select id, 'New User Registered', concat('New member joined: ', new.email), 'admin'
  from public.profiles
  where role = 'admin';

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

-- =====================================================================
-- 10. ATOMIC BOOKING RPC (PREVENTS OVERBOOKING & CLIENT PRICE TAMPERING)
-- =====================================================================
create or replace function public.create_booking_atomic(
  p_event_id uuid,
  p_ticket_quantity integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_event record;
  v_booking_code text;
  v_qr_token text;
  v_total numeric(10, 2);
  v_booking_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required to book tickets.';
  end if;

  if p_ticket_quantity is null or p_ticket_quantity < 1 or p_ticket_quantity > 10 then
    raise exception 'Ticket quantity must be between 1 and 10.';
  end if;

  -- Lock event row to prevent concurrent overbooking
  select * into v_event
  from public.events
  where id = p_event_id
  for update;

  if not found then
    raise exception 'Event not found.';
  end if;

  if v_event.status <> 'active' then
    raise exception 'This event is not open for booking.';
  end if;

  if v_event.available_seats < p_ticket_quantity then
    raise exception 'Insufficient seats available. Only % left.', v_event.available_seats;
  end if;

  -- Calculate final price strictly on the server
  v_total := v_event.ticket_price * p_ticket_quantity;
  v_booking_code := 'ENGL' || to_char(now(), 'YYYY') || lpad(floor(random() * 900000 + 100000)::text, 6, '0');
  v_qr_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');

  update public.events
  set available_seats = available_seats - p_ticket_quantity
  where id = p_event_id;

  insert into public.bookings (
    booking_code, user_id, event_id, ticket_quantity,
    unit_price, total_amount, booking_status, ticket_status, qr_token
  ) values (
    v_booking_code, v_user_id, p_event_id, p_ticket_quantity,
    v_event.ticket_price, v_total, 'confirmed', 'valid', v_qr_token
  )
  returning id into v_booking_id;

  -- User confirmation notification
  insert into public.notifications (user_id, title, message, type, related_booking_id)
  values (
    v_user_id,
    'Booking Confirmed!',
    format('Reserved %s ticket(s) for %s. Booking ID: %s', p_ticket_quantity, v_event.title, v_booking_code),
    'booking',
    v_booking_id
  );

  -- Admin notification
  insert into public.notifications (user_id, title, message, type, related_booking_id)
  select id, 'New Booking Received',
         format('%s ticket(s) booked for %s (%s)', p_ticket_quantity, v_event.title, v_booking_code),
         'admin',
         v_booking_id
  from public.profiles
  where role = 'admin';

  -- Capacity reached alert
  if (v_event.available_seats - p_ticket_quantity) = 0 then
    insert into public.notifications (user_id, title, message, type)
    select id, 'Event Sold Out', format('%s has reached full capacity.', v_event.title), 'admin'
    from public.profiles
    where role = 'admin';
  end if;

  return jsonb_build_object(
    'id', v_booking_id,
    'booking_code', v_booking_code,
    'qr_token', v_qr_token,
    'event_id', p_event_id,
    'event_title', v_event.title,
    'ticket_quantity', p_ticket_quantity,
    'unit_price', v_event.ticket_price,
    'total_amount', v_total,
    'booking_status', 'confirmed',
    'ticket_status', 'valid',
    'is_reservation', true
  );
end;
$$;

-- =====================================================================
-- 11. ATOMIC QR TICKET VERIFICATION RPC (ADMIN ONLY)
-- =====================================================================
create or replace function public.verify_ticket_atomic(
  p_code_or_token text,
  p_mark_used boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin_id uuid := auth.uid();
  v_booking record;
  v_event record;
  v_profile record;
  v_status text;
  v_checked_in_at timestamptz;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: Admin access required to verify tickets.';
  end if;

  select * into v_booking
  from public.bookings
  where upper(booking_code) = upper(trim(p_code_or_token))
     or qr_token = trim(p_code_or_token)
  for update;

  if not found then
    return jsonb_build_object('status', 'invalid', 'message', 'Ticket not found.');
  end if;

  select * into v_event from public.events where id = v_booking.event_id;
  select id, full_name, email into v_profile from public.profiles where id = v_booking.user_id;

  v_checked_in_at := v_booking.checked_in_at;

  if v_booking.booking_status = 'cancelled' or v_booking.ticket_status = 'cancelled' then
    v_status := 'cancelled';
  elsif v_event.status <> 'active' then
    v_status := 'event_unavailable';
  elsif v_booking.ticket_status = 'used' then
    v_status := 'already_used';
  else
    v_status := 'valid';
    if p_mark_used then
      update public.bookings
      set ticket_status = 'used', checked_in_at = now()
      where id = v_booking.id
      returning checked_in_at into v_checked_in_at;
    end if;
  end if;

  insert into public.admin_activity_logs (admin_id, action, entity_type, entity_id, details)
  values (
    v_admin_id,
    'verify_ticket',
    'booking',
    v_booking.id::text,
    jsonb_build_object('booking_code', v_booking.booking_code, 'result', v_status, 'marked_used', p_mark_used and v_status = 'valid')
  );

  return jsonb_build_object(
    'status', v_status,
    'booking_code', v_booking.booking_code,
    'ticket_quantity', v_booking.ticket_quantity,
    'total_amount', v_booking.total_amount,
    'checked_in_at', v_checked_in_at,
    'event_title', v_event.title,
    'event_date', v_event.event_date,
    'venue', v_event.venue,
    'attendee_name', v_profile.full_name,
    'attendee_email', v_profile.email
  );
end;
$$;

-- =====================================================================
-- 12. EXPLICIT FUNCTION EXECUTE GRANTS / REVOCATIONS
-- =====================================================================
revoke execute on function public.handle_updated_at() from public, anon, authenticated;
revoke execute on function public.handle_new_auth_user() from public, anon, authenticated;

revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

revoke execute on function public.create_booking_atomic(uuid, integer) from public, anon;
grant execute on function public.create_booking_atomic(uuid, integer) to authenticated;

revoke execute on function public.verify_ticket_atomic(text, boolean) from public, anon;
grant execute on function public.verify_ticket_atomic(text, boolean) to authenticated;
