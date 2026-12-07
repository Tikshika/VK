# VK Industries website + HRMS

Next.js 16 (App Router, TypeScript, Tailwind v4) app in `web/`, Supabase backend in `supabase/`.

## Run locally

```
cd web
npm install
cp .env.example .env.local   # optional until Supabase credentials exist
npm run dev
```

Without Supabase env vars the app runs in **demo mode**: in-memory data, and any email/password
signs in as admin locally. Production demo sign-in is disabled by default.

To temporarily enable the same demo login on Vercel, add `VK_ALLOW_UNSAFE_DEMO_LOGIN=true`
under the project's production environment variables and redeploy. **Anyone on the internet can
then sign in as admin, even with blank credentials.** Use only public sample data: in-memory
changes can disappear at any time or differ between server instances. Remove the variable and
redeploy when finished; configure Supabase before using real data. If Supabase is configured,
its authentication takes precedence over demo login.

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