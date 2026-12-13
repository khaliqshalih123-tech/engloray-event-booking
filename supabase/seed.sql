-- ENGLORAY Smart Event Booking System
-- SAMPLE DEMONSTRATION SEED DATA (Zero passwords or secrets!)
-- Safe to re-run (uses ON CONFLICT DO NOTHING on unique slugs).

insert into public.categories (name, slug, description)
values
  ('Concerts', 'concerts', 'Live rock, indie, electronic & stadium concerts.'),
  ('Festivals', 'festivals', 'Cultural celebrations, college fests, weddings & countdown nights.'),
  ('Arts', 'arts', 'Red-carpet award galas, digital art & exhibitions.'),
  ('Tech', 'tech', 'AI summits, developer expos & innovation forums.'),
  ('Sports', 'sports', 'Floodlit championships and arena leagues.'),
  ('Workshops', 'workshops', 'Hands-on design, motion & engineering masterclasses.')
on conflict (slug) do nothing;

insert into public.events (
  title, slug, description, category_id, image_url,
  venue, city, event_date, start_time, ticket_price,
  total_seats, available_seats, status
)
select
  'Concert Music Event', 'concert-music-event',
  'Experience the biggest live music festival of the year with world-class headliners, spatial audio, and neon stage production.',
  c.id, '/images/event-rock.jpg',
  'Nehru Indoor Stadium', 'Chennai', '2026-12-20', '20:00', 999.00,
  2500, 1200, 'active'
from public.categories c where c.slug = 'concerts'
on conflict (slug) do nothing;

insert into public.events (
  title, slug, description, category_id, image_url,
  venue, city, event_date, start_time, ticket_price,
  total_seats, available_seats, status
)
select
  'College Culturals', 'college-culturals-2027',
  'Join 5,000+ students and performers for two high-energy days of live band battles, pro-night concerts, dance showcases, and campus carnivals.',
  c.id, '/images/event-culturals.jpg',
  'Horizon Campus Main Ground', 'Bengaluru', '2027-01-15', '09:00', 1199.00,
  1500, 680, 'active'
from public.categories c where c.slug = 'festivals'
on conflict (slug) do nothing;

insert into public.events (
  title, slug, description, category_id, image_url,
  venue, city, event_date, start_time, ticket_price,
  total_seats, available_seats, status
)
select
  'Diwali Fest Event', 'diwali-fest-event',
  'Celebrate the festival of lights at a grand heritage courtyard illuminated by 10,000 diyas, live music, and artisan markets.',
  c.id, '/images/event-diwali.jpg',
  'Island Grounds Heritage Arena', 'Chennai', '2026-11-08', '18:00', 599.00,
  3000, 1950, 'active'
from public.categories c where c.slug = 'festivals'
on conflict (slug) do nothing;

insert into public.events (
  title, slug, description, category_id, image_url,
  venue, city, event_date, start_time, ticket_price,
  total_seats, available_seats, status
)
select
  'Award Ceremonies', 'award-ceremonies-2027',
  'Celebrate excellence on a glamorous red-carpet night featuring cinematic LED stage productions, live keynote honors, and VIP gala dining.',
  c.id, '/images/event-awards.jpg',
  'Grand Sapphire Gala Hall', 'Mumbai', '2027-02-14', '19:30', 1499.00,
  1800, 540, 'active'
from public.categories c where c.slug = 'arts'
on conflict (slug) do nothing;

insert into public.events (
  title, slug, description, category_id, image_url,
  venue, city, event_date, start_time, ticket_price,
  total_seats, available_seats, status
)
select
  'Wedding Event', 'royal-wedding-event-2027',
  'An enchanting luxury wedding gala featuring floral mandap architecture, ambient chandeliers, live acoustic ensembles, and gourmet dining.',
  c.id, '/images/event-wedding.jpg',
  'Grand Royal Palace Gardens', 'Hyderabad', '2027-01-20', '18:30', 999.00,
  1200, 840, 'active'
from public.categories c where c.slug = 'festivals'
on conflict (slug) do nothing;

insert into public.events (
  title, slug, description, category_id, image_url,
  venue, city, event_date, start_time, ticket_price,
  total_seats, available_seats, status
)
select
  'Birthday Party', 'birthday-party-2027',
  'An unforgettable neon-themed birthday celebration complete with live DJ sets, custom cake centerpiece lighting, confetti, and rooftop lounges.',
  c.id, '/images/event-birthday.jpg',
  'Skyline Lounge Terrace', 'Bengaluru', '2027-02-28', '19:00', 799.00,
  400, 220, 'active'
from public.categories c where c.slug = 'festivals'
on conflict (slug) do nothing;

insert into public.events (
  title, slug, description, category_id, image_url,
  venue, city, event_date, start_time, ticket_price,
  total_seats, available_seats, status
)
select
  'Engagement Ceremony', 'engagement-ceremony-2027',
  'Mark a timeless milestone surrounded by floral ring arches, crystal chandeliers, soft electric-blue and violet lighting, and banquet hospitality.',
  c.id, '/images/event-engagement.jpg',
  'Aura Royal Ballroom', 'Chennai', '2027-03-12', '18:30', 1299.00,
  600, 360, 'active'
from public.categories c where c.slug = 'festivals'
on conflict (slug) do nothing;

insert into public.events (
  title, slug, description, category_id, image_url,
  venue, city, event_date, start_time, ticket_price,
  total_seats, available_seats, status
)
select
  'New Year Management', 'new-year-management-2027',
  'Ring in the New Year with luxury countdown production featuring synchronized fireworks, neon stage lighting, headline DJs, and VIP gala tables.',
  c.id, '/images/event-newyear.jpg',
  'Grand Horizon Open Arena', 'New Delhi', '2026-12-31', '20:30', 1499.00,
  1200, 285, 'active'
from public.categories c where c.slug = 'festivals'
on conflict (slug) do nothing;

insert into public.events (
  title, slug, description, category_id, image_url,
  venue, city, event_date, start_time, ticket_price,
  total_seats, available_seats, status
)
select
  'Corporate Meetings', 'corporate-meetings-2027',
  'Host high-impact executive board meetings, leadership summits, product launches, and annual meetings with seamless AV production and instant QR check-in.',
  c.id, '/images/event-corporate.jpg',
  'Executive Summit Hall', 'Bengaluru', '2027-03-18', '09:30', 1799.00,
  300, 180, 'active'
from public.categories c where c.slug = 'tech'
on conflict (slug) do nothing;
