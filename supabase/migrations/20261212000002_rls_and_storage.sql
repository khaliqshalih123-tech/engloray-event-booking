-- ENGLORAY Smart Event Booking System
-- Migration 02: Strict Row Level Security (RLS), Realtime & Storage Policies

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.events enable row level security;
alter table public.bookings enable row level security;
alter table public.notifications enable row level security;
alter table public.admin_activity_logs enable row level security;

-- =====================================================================
-- PROFILES
-- =====================================================================
create policy "Users can view own profile"
on public.profiles for select
using (auth.uid() = id or public.is_admin());

create policy "Users can update own non-role fields"
on public.profiles for update
using (auth.uid() = id)
with check (
  auth.uid() = id
  and role = (select role from public.profiles where id = auth.uid())
);

-- =====================================================================
-- CATEGORIES
-- =====================================================================
create policy "Categories are publicly readable"
on public.categories for select
using (true);

create policy "Only admins manage categories"
on public.categories for all
using (public.is_admin())
with check (public.is_admin());

-- =====================================================================
-- EVENTS
-- =====================================================================
create policy "Public can view active events"
on public.events for select
using (status = 'active' or public.is_admin());

create policy "Only admins create events"
on public.events for insert
with check (public.is_admin());

create policy "Only admins update events"
on public.events for update
using (public.is_admin())
with check (public.is_admin());

create policy "Only admins delete events without bookings"
on public.events for delete
using (
  public.is_admin()
  and not exists (select 1 from public.bookings where event_id = events.id)
);

-- =====================================================================
-- BOOKINGS
-- =====================================================================
create policy "Users view own bookings, admins view all"
on public.bookings for select
using (auth.uid() = user_id or public.is_admin());

-- Note: Direct client inserts/deletes intentionally blocked!
-- Bookings MUST go through public.create_booking_atomic() RPC or Edge Function.
revoke insert, delete on public.bookings from anon, authenticated;

create policy "Only admins update booking status"
on public.bookings for update
using (public.is_admin())
with check (public.is_admin());

-- =====================================================================
-- NOTIFICATIONS
-- =====================================================================
create policy "Users view own notifications"
on public.notifications for select
using (auth.uid() = user_id);

-- Restrict UPDATE strictly to is_read column so users cannot alter
-- user_id, title, message, type, related_booking_id, or created_at.
revoke insert, update, delete on public.notifications from anon, authenticated;
grant update (is_read) on public.notifications to authenticated;

create policy "Users mark own notifications as read"
on public.notifications for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Note: Notification inserts are done strictly by trusted SECURITY DEFINER functions.

-- =====================================================================
-- ADMIN ACTIVITY LOGS
-- =====================================================================
create policy "Only admins view activity logs"
on public.admin_activity_logs for select
using (public.is_admin());

-- =====================================================================
-- SUPABASE REALTIME PUBLICATION
-- =====================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;

-- =====================================================================
-- STORAGE BUCKET: event-images (public read, admin-only write)
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'event-images',
  'event-images',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do nothing;

create policy "Public read event images"
on storage.objects for select
using (bucket_id = 'event-images');

create policy "Admins upload event images"
on storage.objects for insert
with check (bucket_id = 'event-images' and public.is_admin());

create policy "Admins update event images"
on storage.objects for update
using (bucket_id = 'event-images' and public.is_admin());

create policy "Admins delete event images"
on storage.objects for delete
using (bucket_id = 'event-images' and public.is_admin());
