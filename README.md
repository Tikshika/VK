# VK Industries website + HRMS

Next.js 16 (App Router, TypeScript, Tailwind v4) app in `web/`, Supabase backend in `supabase/`.

## Run locally

```
cd web
npm install
cp .env.example .env.local   # optional until Supabase credentials exist
npm run dev
```

Without Supabase env vars the app runs in **demo mode** with in-memory data. Locally, any
credentials sign in as admin unless demo credentials are configured. Production demo sign-in
is disabled unless all three of the following server-side environment variables are set:

- `VK_DEMO_USER_ID`: demo admin user ID.
- `VK_DEMO_PASSWORD`: demo admin password.
- `VK_DEMO_SESSION_SECRET`: a unique random secret of at least 32 characters for signing sessions.

Set these in the Vercel project's production environment variables and redeploy, or in
`web/.env.local` for local use. Never commit the password or session secret. Demo sign-in has
no password reset or brute-force protection; use a strong password and only public sample data.
In-memory changes can disappear at any time or differ between server instances. Configure
Supabase before using real data; its authentication takes precedence over demo credentials.

## Connect Supabase

1. In the Supabase SQL editor run `supabase/schema.sql`, then optionally `supabase/seed.sql`.
2. Fill `.env.local`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Create a user under Authentication, then promote it to admin:
   `update public.profiles set role='admin' where id='<user uuid>';`
4. Employees: set `profiles.employee_id` to link a login to an employee record so they can use `/attendance`.

Product images are stored in the public `product-images` bucket (created by the schema).

## Routes

- Public: `/`, `/products/[slug]`, `/about`
- Admin (login required): `/admin/login`, `/admin/upload-product`, `/admin/hrms`, `/admin/hrms/[code]`
- Attendance submit (any signed-in user): `/attendance`