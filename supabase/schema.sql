-- VK Industries : Supabase (PostgreSQL) schema
-- Run in the Supabase SQL editor (or `supabase db push`). Safe to re-run.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- helpers
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------- employees
create table if not exists public.shifts (
  code        text primary key,
  label       text not null,
  start_time  time not null,
  end_time    time not null
);

create table if not exists public.employees (
  id                    uuid primary key default gen_random_uuid(),
  emp_code              text not null unique check (emp_code ~ '^VK-EMP-[0-9]{3,}$'),
  full_name             text not null,
  role_title            text not null,
  department            text not null default 'Sheet Metal Pressing Unit',
  shift_code            text not null references public.shifts(code),
  workstation           text,
  phone                 text,
  joined_on             date not null default current_date,
  status                text not null default 'active' check (status in ('active','inactive')),
  casual_leave_balance  int  not null default 12 check (casual_leave_balance >= 0),
  medical_leave_balance int  not null default 6  check (medical_leave_balance >= 0),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
drop trigger if exists employees_updated on public.employees;
create trigger employees_updated before update on public.employees
  for each row execute function public.set_updated_at();

create table if not exists public.employee_certifications (
  id          uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  name        text not null
);
create index if not exists employee_certifications_emp_idx on public.employee_certifications(employee_id);

-- ---------------------------------------------------------------- profiles (auth users)
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  role        text not null default 'employee' check (role in ('admin','employee')),
  employee_id uuid unique references public.employees(id) on delete set null,
  created_at  timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.current_employee_id()
returns uuid language sql stable security definer set search_path = public as $$
  select employee_id from public.profiles where id = auth.uid();
$$;

-- New auth users become 'employee' by default. Promote an admin manually:
--   update public.profiles set role = 'admin' where id = '<auth user uuid>';
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- catalog
create table if not exists public.categories (
  slug       text primary key,
  name       text not null,
  sort_order int  not null default 0
);

create table if not exists public.products (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  part_code     text not null unique,
  name          text not null,
  category_slug text not null references public.categories(slug),
  material      text not null,          -- e.g. 1.8 mm SS304
  tolerance     text,                   -- e.g. +/-0.05 mm
  summary       text not null,
  description   text,
  specs         jsonb not null default '[]'::jsonb,  -- [{"label":"Material Grade","value":"SS304"}]
  min_order_qty int not null default 500 check (min_order_qty > 0),
  image_path    text,                   -- object path inside the product-images bucket
  is_published  boolean not null default true,
  created_by    uuid references auth.users(id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists products_category_idx on public.products(category_slug);
drop trigger if exists products_updated on public.products;
create trigger products_updated before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------- customer logos
create table if not exists public.clients (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique check (char_length(name) <= 120),
  logo_path   text not null,            -- object path in client-logos bucket, or a site path like /clients/x.png
  bg_color    text check (bg_color ~ '^#[0-9a-fA-F]{6}$'),
  cover       boolean not null default false,
  sort_order  int not null default 0,
  created_by  uuid references auth.users(id),
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------- leads
create table if not exists public.quote_requests (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid references public.products(id) on delete set null,
  part_code   text not null,
  quantity    int  not null check (quantity > 0),
  email       text not null check (char_length(email) <= 254),
  notes       text check (char_length(notes) <= 2000),
  status      text not null default 'new' check (status in ('new','contacted','closed')),
  created_at  timestamptz not null default now()
);

create table if not exists public.inquiries (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) <= 120),
  company     text not null check (char_length(company) <= 160),
  email       text not null check (char_length(email) <= 254),
  phone       text not null check (char_length(phone) <= 30),
  message     text not null check (char_length(message) <= 4000),
  status      text not null default 'new' check (status in ('new','contacted','closed')),
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------- HRMS
create table if not exists public.attendance_records (
  id          uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  work_date   date not null,
  shift_code  text not null references public.shifts(code),
  workstation text,
  check_in    timestamptz,
  check_out   timestamptz,
  note        text check (char_length(note) <= 500),
  created_at  timestamptz not null default now(),
  unique (employee_id, work_date)
);
create index if not exists attendance_date_idx on public.attendance_records(work_date);

create table if not exists public.leave_requests (
  id          uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  leave_type  text not null check (leave_type in ('Casual Leave','Medical Leave')),
  start_date  date not null,
  end_date    date not null,
  reason      text,
  status      text not null default 'pending' check (status in ('pending','approved','declined')),
  decided_by  uuid references auth.users(id),
  decided_at  timestamptz,
  created_at  timestamptz not null default now(),
  check (end_date >= start_date)
);
create index if not exists leave_status_idx on public.leave_requests(status);

create table if not exists public.payroll_records (
  id               uuid primary key default gen_random_uuid(),
  employee_id      uuid not null references public.employees(id) on delete cascade,
  period           date not null check (period = date_trunc('month', period)::date),
  days_worked      int  not null default 0,
  working_days     int  not null default 26,
  basic_wage       numeric(12,2) not null default 0,
  overtime_hours   numeric(6,2)  not null default 0,
  overtime_pay     numeric(12,2) not null default 0,
  shift_allowance  numeric(12,2) not null default 0,
  epf              numeric(12,2) not null default 0,
  esi              numeric(12,2) not null default 0,
  net_pay          numeric(12,2) generated always as
                   (basic_wage + overtime_pay + shift_allowance - epf - esi) stored,
  payment_status   text not null default 'pending' check (payment_status in ('pending','paid')),
  payment_mode     text not null default 'NEFT',
  payslip_sent_at  timestamptz,
  unique (employee_id, period)
);

-- ---------------------------------------------------------------- Row Level Security
alter table public.shifts                   enable row level security;
alter table public.employees                enable row level security;
alter table public.employee_certifications  enable row level security;
alter table public.profiles                 enable row level security;
alter table public.categories               enable row level security;
alter table public.products                 enable row level security;
alter table public.clients                  enable row level security;
alter table public.quote_requests           enable row level security;
alter table public.inquiries                enable row level security;
alter table public.attendance_records       enable row level security;
alter table public.leave_requests           enable row level security;
alter table public.payroll_records          enable row level security;

-- Public catalog
drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories for select using (true);
drop policy if exists categories_admin on public.categories;
create policy categories_admin on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists products_read on public.products;
create policy products_read on public.products for select using (is_published or public.is_admin());
drop policy if exists products_admin on public.products;
create policy products_admin on public.products for all using (public.is_admin()) with check (public.is_admin());

-- Customer logos
drop policy if exists clients_read on public.clients;
create policy clients_read on public.clients for select using (true);
drop policy if exists clients_admin on public.clients;
create policy clients_admin on public.clients for all using (public.is_admin()) with check (public.is_admin());

-- Leads: anyone may submit, only admins may read/manage
drop policy if exists quotes_insert on public.quote_requests;
create policy quotes_insert on public.quote_requests for insert with check (status = 'new');
drop policy if exists quotes_admin on public.quote_requests;
create policy quotes_admin on public.quote_requests for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists inquiries_insert on public.inquiries;
create policy inquiries_insert on public.inquiries for insert with check (status = 'new');
drop policy if exists inquiries_admin on public.inquiries;
create policy inquiries_admin on public.inquiries for all using (public.is_admin()) with check (public.is_admin());

-- Profiles
drop policy if exists profiles_self on public.profiles;
create policy profiles_self on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_admin on public.profiles;
create policy profiles_admin on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- HRMS
drop policy if exists shifts_read on public.shifts;
create policy shifts_read on public.shifts for select using (auth.uid() is not null);
drop policy if exists shifts_admin on public.shifts;
create policy shifts_admin on public.shifts for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists employees_read on public.employees;
create policy employees_read on public.employees for select
  using (public.is_admin() or id = public.current_employee_id());
drop policy if exists employees_admin on public.employees;
create policy employees_admin on public.employees for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists certs_read on public.employee_certifications;
create policy certs_read on public.employee_certifications for select
  using (public.is_admin() or employee_id = public.current_employee_id());
drop policy if exists certs_admin on public.employee_certifications;
create policy certs_admin on public.employee_certifications for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists attendance_read on public.attendance_records;
create policy attendance_read on public.attendance_records for select
  using (public.is_admin() or employee_id = public.current_employee_id());
drop policy if exists attendance_write on public.attendance_records;
create policy attendance_write on public.attendance_records for insert
  with check (public.is_admin() or employee_id = public.current_employee_id());
drop policy if exists attendance_update on public.attendance_records;
create policy attendance_update on public.attendance_records for update
  using (public.is_admin() or employee_id = public.current_employee_id())
  with check (public.is_admin() or employee_id = public.current_employee_id());
drop policy if exists attendance_admin_delete on public.attendance_records;
create policy attendance_admin_delete on public.attendance_records for delete using (public.is_admin());

drop policy if exists leave_read on public.leave_requests;
create policy leave_read on public.leave_requests for select
  using (public.is_admin() or employee_id = public.current_employee_id());
drop policy if exists leave_insert on public.leave_requests;
create policy leave_insert on public.leave_requests for insert
  with check (status = 'pending' and (public.is_admin() or employee_id = public.current_employee_id()));
drop policy if exists leave_admin on public.leave_requests;
create policy leave_admin on public.leave_requests for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists payroll_read on public.payroll_records;
create policy payroll_read on public.payroll_records for select
  using (public.is_admin() or employee_id = public.current_employee_id());
drop policy if exists payroll_admin on public.payroll_records;
create policy payroll_admin on public.payroll_records for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- Storage bucket (product photos)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists product_images_read on storage.objects;
create policy product_images_read on storage.objects for select
  using (bucket_id = 'product-images');
drop policy if exists product_images_admin_write on storage.objects;
create policy product_images_admin_write on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());
drop policy if exists product_images_admin_update on storage.objects;
create policy product_images_admin_update on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin());
drop policy if exists product_images_admin_delete on storage.objects;
create policy product_images_admin_delete on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());

-- ---------------------------------------------------------------- Storage bucket (client logos)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('client-logos', 'client-logos', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists client_logos_read on storage.objects;
create policy client_logos_read on storage.objects for select
  using (bucket_id = 'client-logos');
drop policy if exists client_logos_admin_write on storage.objects;
create policy client_logos_admin_write on storage.objects for insert
  with check (bucket_id = 'client-logos' and public.is_admin());
drop policy if exists client_logos_admin_update on storage.objects;
create policy client_logos_admin_update on storage.objects for update
  using (bucket_id = 'client-logos' and public.is_admin());
drop policy if exists client_logos_admin_delete on storage.objects;
create policy client_logos_admin_delete on storage.objects for delete
  using (bucket_id = 'client-logos' and public.is_admin());

-- ---------------------------------------------------------------- Hero slides
create table if not exists public.hero_slides (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  image_path  text not null,            -- object path in hero-images bucket, or a site path like /hero/x.jpg
  sort_order  int not null default 0,
  created_by  uuid references auth.users(id),
  created_at  timestamptz not null default now()
);
alter table public.hero_slides enable row level security;
drop policy if exists hero_slides_read on public.hero_slides;
create policy hero_slides_read on public.hero_slides for select using (true);
drop policy if exists hero_slides_admin on public.hero_slides;
create policy hero_slides_admin on public.hero_slides for all using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('hero-images', 'hero-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists hero_images_read on storage.objects;
create policy hero_images_read on storage.objects for select
  using (bucket_id = 'hero-images');
drop policy if exists hero_images_admin_write on storage.objects;
create policy hero_images_admin_write on storage.objects for insert
  with check (bucket_id = 'hero-images' and public.is_admin());
drop policy if exists hero_images_admin_update on storage.objects;
create policy hero_images_admin_update on storage.objects for update
  using (bucket_id = 'hero-images' and public.is_admin());
drop policy if exists hero_images_admin_delete on storage.objects;
create policy hero_images_admin_delete on storage.objects for delete
  using (bucket_id = 'hero-images' and public.is_admin());
