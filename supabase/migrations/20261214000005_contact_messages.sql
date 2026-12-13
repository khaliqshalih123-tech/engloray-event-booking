-- ENGLORAY Smart Event Booking System
-- Migration 05: Contact Messages Table, Strict RLS & Realtime Publication
-- Zero-cost Supabase PostgreSQL architecture

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  email text not null check (
    char_length(trim(email)) between 5 and 254
    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  ),
  subject text not null default '' check (char_length(subject) <= 200),
  message text not null check (char_length(trim(message)) between 10 and 3000),
  status text not null default 'unread' check (status in ('unread', 'read', 'replied')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_status on public.contact_messages(status);
create index if not exists idx_contact_messages_created_at on public.contact_messages(created_at desc);

drop trigger if exists trg_contact_messages_updated_at on public.contact_messages;
create trigger trg_contact_messages_updated_at
before update on public.contact_messages
for each row execute function public.handle_updated_at();

-- Enable Row Level Security
alter table public.contact_messages enable row level security;

-- Lock down privileges explicitly
revoke all on public.contact_messages from anon, authenticated;
grant insert (name, email, subject, message) on public.contact_messages to anon, authenticated;
grant select on public.contact_messages to authenticated;
grant update (status) on public.contact_messages to authenticated;

-- 1. Public INSERT: anonymous and authenticated visitors may submit valid messages only
--    (status is forced to 'unread' via default; column-level grant prevents overriding id/status/timestamps)
create policy "Anyone can submit contact messages"
on public.contact_messages for insert
to anon, authenticated
with check (
  status = 'unread'
  and char_length(trim(name)) between 2 and 120
  and char_length(trim(email)) between 5 and 254
  and char_length(trim(message)) between 10 and 3000
);

-- 2. Admin-only SELECT: visitors and regular users cannot read any messages
create policy "Only admins view contact messages"
on public.contact_messages for select
to authenticated
using (public.is_admin());

-- 3. Admin-only UPDATE (status column only)
create policy "Only admins update contact message status"
on public.contact_messages for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Enable Realtime updates for admin inbox
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'contact_messages'
  ) then
    alter publication supabase_realtime add table public.contact_messages;
  end if;
end $$;
