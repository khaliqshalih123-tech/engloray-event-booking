-- ENGLORAY Smart Event Booking System
-- Migration 03: Atomic Booking Cancellation & Admin Dashboard Stats RPCs

-- =====================================================================
-- 1. ATOMIC BOOKING CANCELLATION (Restores seats + notifies user & admin)
-- =====================================================================
create or replace function public.cancel_booking_atomic(
  p_booking_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_is_admin boolean := public.is_admin();
  v_booking record;
  v_event record;
begin
  if v_user_id is null then
    raise exception 'Authentication required.';
  end if;

  select * into v_booking
  from public.bookings
  where id = p_booking_id
  for update;

  if not found then
    raise exception 'Booking not found.';
  end if;

  if v_booking.user_id <> v_user_id and not v_is_admin then
    raise exception 'Unauthorized to cancel this booking.';
  end if;

  if v_booking.booking_status = 'cancelled' then
    raise exception 'Booking is already cancelled.';
  end if;

  if v_booking.ticket_status = 'used' then
    raise exception 'Used tickets cannot be cancelled.';
  end if;

  select * into v_event from public.events where id = v_booking.event_id for update;

  update public.bookings
  set booking_status = 'cancelled',
      ticket_status = 'cancelled'
  where id = p_booking_id;

  -- Restore seats atomically without exceeding total_seats
  update public.events
  set available_seats = least(total_seats, available_seats + v_booking.ticket_quantity)
  where id = v_booking.event_id;

  -- User cancellation notification
  insert into public.notifications (user_id, title, message, type, related_booking_id)
  values (
    v_booking.user_id,
    'Booking Cancelled',
    format('Your reservation %s for %s has been cancelled and seats released.', v_booking.booking_code, v_event.title),
    'cancellation',
    v_booking.id
  );

  -- Admin notification
  insert into public.notifications (user_id, title, message, type, related_booking_id)
  select id, 'Booking Cancelled',
         format('Booking %s for %s was cancelled (%s seat(s) restored).', v_booking.booking_code, v_event.title, v_booking.ticket_quantity),
         'admin',
         v_booking.id
  from public.profiles
  where role = 'admin';

  if v_is_admin then
    insert into public.admin_activity_logs (admin_id, action, entity_type, entity_id, details)
    values (v_user_id, 'cancel_booking', 'booking', v_booking.id::text, jsonb_build_object('booking_code', v_booking.booking_code));
  end if;

  return jsonb_build_object(
    'id', v_booking.id,
    'booking_code', v_booking.booking_code,
    'booking_status', 'cancelled',
    'ticket_status', 'cancelled'
  );
end;
$$;

-- =====================================================================
-- 2. ADMIN DASHBOARD LIVE STATS RPC
-- =====================================================================
create or replace function public.get_admin_dashboard_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: Admin access required.';
  end if;

  return jsonb_build_object(
    'total_users', (select count(*) from public.profiles),
    'total_events', (select count(*) from public.events),
    'total_bookings', (select count(*) from public.bookings),
    'confirmed_bookings', (select count(*) from public.bookings where booking_status = 'confirmed'),
    'total_available_seats', (select coalesce(sum(available_seats), 0) from public.events where status = 'active'),
    'total_revenue', (select coalesce(sum(total_amount), 0) from public.bookings where booking_status = 'confirmed')
  );
end;
$$;

-- =====================================================================
-- 3. EXPLICIT FUNCTION EXECUTE GRANTS / REVOCATIONS
-- =====================================================================
revoke execute on function public.cancel_booking_atomic(uuid) from public, anon;
grant execute on function public.cancel_booking_atomic(uuid) to authenticated;

revoke execute on function public.get_admin_dashboard_stats() from public, anon;
grant execute on function public.get_admin_dashboard_stats() to authenticated;
