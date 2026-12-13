# Zero-Cost Deployment Guide (₹0 Budget)

Stack:
- **Frontend:** Cloudflare Pages (Free)
- **Database, Auth, Storage, Realtime, Edge Functions:** Supabase (Free Tier)
- **Source Code:** GitHub (Free)

---

## 1. Create Supabase Project (Free Tier)
1. Sign up at https://supabase.com and create a new project on the **Free** plan.
2. Open **SQL Editor** and run in order:
   - `supabase/migrations/20261212000001_initial_schema.sql`
   - `supabase/migrations/20261212000002_rls_and_storage.sql`
   - `supabase/seed.sql` (sample demonstration categories & events)
3. Go to **Project Settings → API** and copy:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon / publishable key` → `VITE_SUPABASE_ANON_KEY`
4. Create `client/.env` from `client/.env.example` and paste both values. Never commit `.env`!

## 2. Bootstrap Admin Account (`engloray@2026`)
Set Edge Function secrets (never commit these):
```bash
supabase secrets set BOOTSTRAP_SECRET="<strong-random-one-time-token>"
supabase secrets set ADMIN_EMAIL="<your-real-admin-email>"
supabase secrets set ADMIN_INITIAL_PASSWORD="<your-initial-password>"
supabase functions deploy bootstrap-admin
```
Invoke `POST https://<project-ref>.supabase.co/functions/v1/bootstrap-admin` once with header `x-bootstrap-secret: <token>`.
After first login, rotate the admin password and disable/delete the bootstrap function.

## 3. Deploy Edge Functions
```bash
supabase functions deploy create-booking
supabase functions deploy verify-ticket
```

## 4. Deploy Frontend to Cloudflare Pages (Free)
1. Push repository to **GitHub** (verify `.env` and `node_modules` are ignored).
2. In **Cloudflare Pages → Create a project → Connect to Git**:
   - **Root directory:** `engloray-event-booking/client`
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
   - **Environment variables:**
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
3. `client/public/_redirects` automatically enables React Router SPA fallback (`/* /index.html 200`).
4. Add your Cloudflare Pages URL to **Supabase → Authentication → URL Configuration → Redirect URLs**.
