-- RouteTrust schema. Run in Supabase SQL editor.
-- Idempotent-ish: drops and recreates in public schema. Use on fresh project.

create extension if not exists "pgcrypto";

-- =========================================================
-- TABLES
-- =========================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  role text not null check (role in ('passenger','driver')),
  full_name text not null,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.driver_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','rejected')),
  opted_in boolean not null default false,
  rating numeric(3,2) not null default 0,
  completed_journeys integer not null default 0,
  bio text,
  photo_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.profiles(id) on delete cascade,
  model text not null,
  registration text not null,
  type text not null check (type in ('hatchback','sedan','suv','auto','bike','van')),
  seats integer not null default 4 check (seats between 2 and 12),
  created_at timestamptz not null default now()
);

create table if not exists public.driver_reviews (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.profiles(id) on delete cascade,
  passenger_id uuid not null references public.profiles(id) on delete cascade,
  journey_id uuid,
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_locations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  created_at timestamptz not null default now()
);

create table if not exists public.journeys (
  id uuid primary key default gen_random_uuid(),
  passenger_id uuid not null references public.profiles(id) on delete cascade,
  driver_id uuid references public.profiles(id) on delete set null,
  status text not null default 'request_sent'
    check (status in ('request_sent','driver_accepted','driver_approaching',
                      'picked_up','in_progress','completed','cancelled')),
  pickup_address text not null,
  pickup_lat double precision not null,
  pickup_lng double precision not null,
  destination_address text not null,
  destination_lat double precision not null,
  destination_lng double precision not null,
  proposed_distance_km numeric(8,2),
  proposed_duration_min integer,
  proposed_fare_total numeric(10,2),
  proposed_route_geometry jsonb,
  proposed_data_source text,
  agreed_fare_total numeric(10,2),
  agreed_route_geometry jsonb,
  agreed_route_distance_km numeric(8,2),
  agreed_route_duration_min integer,
  fare_breakdown jsonb,
  agreement_status text not null default 'pending'
    check (agreement_status in ('pending','passenger_proposed','driver_countered','agreed','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists journeys_passenger_idx on public.journeys(passenger_id);
create index if not exists journeys_driver_idx on public.journeys(driver_id);

create table if not exists public.journey_events (
  id uuid primary key default gen_random_uuid(),
  journey_id uuid not null references public.journeys(id) on delete cascade,
  event_type text not null,
  payload jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.journey_locations (
  id uuid primary key default gen_random_uuid(),
  journey_id uuid not null references public.journeys(id) on delete cascade,
  actor text not null check (actor in ('passenger','driver')),
  lat double precision not null,
  lng double precision not null,
  recorded_at timestamptz not null default now()
);

create index if not exists journey_locations_journey_idx on public.journey_locations(journey_id, recorded_at desc);

create table if not exists public.trusted_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  phone text not null,
  relationship text,
  created_at timestamptz not null default now()
);

create table if not exists public.journey_shares (
  id uuid primary key default gen_random_uuid(),
  journey_id uuid not null references public.journeys(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  token text not null unique default encode(gen_random_bytes(24),'hex'),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.emergency_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  journey_id uuid references public.journeys(id) on delete set null,
  kind text not null check (kind in ('sos','deviation','low_battery','offline')),
  notes text,
  lat double precision,
  lng double precision,
  created_at timestamptz not null default now()
);

-- =========================================================
-- TRIGGER: updated_at
-- =========================================================

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists journeys_touch on public.journeys;
create trigger journeys_touch before update on public.journeys
for each row execute function public.touch_updated_at();

-- =========================================================
-- PROFILE AUTO-CREATION ON AUTH SIGNUP
-- =========================================================

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'role','passenger'),
    coalesce(new.raw_user_meta_data->>'full_name','Unnamed'),
    new.raw_user_meta_data->>'phone'
  );
  if (new.raw_user_meta_data->>'role') = 'driver' then
    insert into public.driver_profiles (id) values (new.id);
  end if;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================

alter table public.profiles           enable row level security;
alter table public.driver_profiles    enable row level security;
alter table public.vehicles           enable row level security;
alter table public.driver_reviews     enable row level security;
alter table public.saved_locations    enable row level security;
alter table public.journeys           enable row level security;
alter table public.journey_events     enable row level security;
alter table public.journey_locations  enable row level security;
alter table public.trusted_contacts   enable row level security;
alter table public.journey_shares     enable row level security;
alter table public.emergency_events   enable row level security;

-- profiles: users read their own; drivers are readable by any authenticated (needed for discovery)
drop policy if exists profiles_self on public.profiles;
create policy profiles_self on public.profiles for select
  using (auth.uid() = id);

drop policy if exists profiles_drivers_public on public.profiles;
create policy profiles_drivers_public on public.profiles for select
  to authenticated
  using (role = 'driver');

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

-- driver_profiles: owner full control; authenticated can read opted-in drivers
drop policy if exists dp_read on public.driver_profiles;
create policy dp_read on public.driver_profiles for select
  to authenticated
  using (opted_in = true or id = auth.uid());

drop policy if exists dp_write on public.driver_profiles;
create policy dp_write on public.driver_profiles for all
  using (id = auth.uid()) with check (id = auth.uid());

-- vehicles: owner control, authenticated read for opted-in drivers
drop policy if exists veh_read on public.vehicles;
create policy veh_read on public.vehicles for select
  to authenticated
  using (exists(select 1 from public.driver_profiles dp where dp.id = vehicles.driver_id and dp.opted_in));

drop policy if exists veh_write on public.vehicles;
create policy veh_write on public.vehicles for all
  using (driver_id = auth.uid()) with check (driver_id = auth.uid());

-- driver_reviews: read for opted-in drivers; write by passengers who completed a journey (simple open insert here)
drop policy if exists rev_read on public.driver_reviews;
create policy rev_read on public.driver_reviews for select
  to authenticated using (true);

drop policy if exists rev_insert on public.driver_reviews;
create policy rev_insert on public.driver_reviews for insert
  to authenticated with check (passenger_id = auth.uid());

-- saved_locations: owner only
drop policy if exists sl_all on public.saved_locations;
create policy sl_all on public.saved_locations for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- journeys: passenger owner; driver assigned; driver requesters can see if driver_id = them OR status='request_sent' and no driver
drop policy if exists journeys_read on public.journeys;
create policy journeys_read on public.journeys for select
  to authenticated
  using (passenger_id = auth.uid() or driver_id = auth.uid());

drop policy if exists journeys_insert on public.journeys;
create policy journeys_insert on public.journeys for insert
  to authenticated with check (passenger_id = auth.uid());

drop policy if exists journeys_update_participants on public.journeys;
create policy journeys_update_participants on public.journeys for update
  to authenticated
  using (passenger_id = auth.uid() or driver_id = auth.uid())
  with check (passenger_id = auth.uid() or driver_id = auth.uid());

-- journey_events / locations: participants only
drop policy if exists je_read on public.journey_events;
create policy je_read on public.journey_events for select to authenticated
  using (exists(select 1 from public.journeys j where j.id = journey_id
                and (j.passenger_id = auth.uid() or j.driver_id = auth.uid())));

drop policy if exists je_insert on public.journey_events;
create policy je_insert on public.journey_events for insert to authenticated
  with check (exists(select 1 from public.journeys j where j.id = journey_id
                and (j.passenger_id = auth.uid() or j.driver_id = auth.uid())));

drop policy if exists jl_read on public.journey_locations;
create policy jl_read on public.journey_locations for select to authenticated
  using (exists(select 1 from public.journeys j where j.id = journey_id
                and (j.passenger_id = auth.uid() or j.driver_id = auth.uid())));

drop policy if exists jl_insert on public.journey_locations;
create policy jl_insert on public.journey_locations for insert to authenticated
  with check (exists(select 1 from public.journeys j where j.id = journey_id
                and (j.passenger_id = auth.uid() or j.driver_id = auth.uid())));

-- trusted_contacts: owner only
drop policy if exists tc_all on public.trusted_contacts;
create policy tc_all on public.trusted_contacts for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- journey_shares: owner (passenger) creates; reads of the share are done via SECURITY DEFINER fn below
drop policy if exists js_owner on public.journey_shares;
create policy js_owner on public.journey_shares for all
  using (created_by = auth.uid()) with check (created_by = auth.uid());

-- emergency_events: owner only
drop policy if exists ee_all on public.emergency_events;
create policy ee_all on public.emergency_events for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- =========================================================
-- PUBLIC SHARE READER (security definer)
-- =========================================================

create or replace function public.get_shared_journey(share_token text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  result jsonb;
begin
  select jsonb_build_object(
    'journey', to_jsonb(j) - 'passenger_id' - 'driver_id',
    'driver', (select jsonb_build_object('full_name', p.full_name) from public.profiles p where p.id = j.driver_id),
    'vehicle', (select to_jsonb(v) from public.vehicles v where v.driver_id = j.driver_id limit 1),
    'last_location', (
      select jsonb_build_object('lat', l.lat, 'lng', l.lng, 'recorded_at', l.recorded_at)
      from public.journey_locations l where l.journey_id = j.id
      order by l.recorded_at desc limit 1
    )
  ) into result
  from public.journeys j
  join public.journey_shares s on s.journey_id = j.id
  where s.token = share_token
    and s.revoked = false
    and s.expires_at > now()
  limit 1;
  return result;
end $$;

grant execute on function public.get_shared_journey(text) to anon, authenticated;