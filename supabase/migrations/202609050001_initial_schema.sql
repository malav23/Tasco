create extension if not exists pgcrypto;

create type public.wall_theme as enum ('strawberry', 'butter', 'sky', 'mint', 'lavender');
create type public.content_visibility as enum ('public', 'friends', 'private');
create type public.friendship_status as enum ('pending', 'accepted', 'blocked');
create type public.memory_orientation as enum ('portrait', 'landscape', 'square');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  username text unique,
  avatar_url text,
  bio text check (char_length(bio) <= 180),
  travel_archetype text default 'City collector',
  home_city text,
  wall_theme public.wall_theme not null default 'strawberry',
  visibility public.content_visibility not null default 'public',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  slug text not null,
  name text not null,
  country text not null,
  country_code char(2) not null,
  date_label text,
  note text check (char_length(note) <= 140),
  stamp text,
  rotation real not null default 0,
  accent text not null default '#df4b35',
  featured boolean not null default false,
  visibility public.content_visibility not null default 'public',
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slug)
);

create unique index one_featured_city_per_user
  on public.cities(user_id) where featured = true;
create index cities_user_sort_idx on public.cities(user_id, sort_order);
create index cities_country_idx on public.cities(country_code);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  city_id uuid not null references public.cities(id) on delete cascade,
  title text,
  start_date date,
  end_date date,
  cover_memory_id uuid,
  visibility public.content_visibility not null default 'public',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);
create index trips_user_idx on public.trips(user_id, start_date desc);
create index trips_city_idx on public.trips(city_id);

create table public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  city_id uuid not null references public.cities(id) on delete cascade,
  trip_id uuid references public.trips(id) on delete set null,
  image_url text,
  storage_path text,
  alt_text text not null,
  caption text check (char_length(caption) <= 240),
  place_name text,
  captured_at timestamptz,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  orientation public.memory_orientation not null default 'landscape',
  visibility public.content_visibility not null default 'public',
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (image_url is not null or storage_path is not null)
);
create index memories_city_sort_idx on public.memories(city_id, sort_order);
create index memories_user_captured_idx on public.memories(user_id, captured_at desc);

alter table public.trips
  add constraint trips_cover_memory_fk
  foreign key (cover_memory_id) references public.memories(id) on delete set null;

create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references public.profiles(id) on delete cascade,
  user_b uuid not null references public.profiles(id) on delete cascade,
  requested_by uuid not null references public.profiles(id) on delete cascade,
  status public.friendship_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (user_a < user_b),
  check (requested_by = user_a or requested_by = user_b),
  unique (user_a, user_b)
);
create index friendships_a_idx on public.friendships(user_a, status);
create index friendships_b_idx on public.friendships(user_b, status);

create table public.saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  city_name text not null,
  country text not null,
  country_code char(2),
  place_name text,
  note text,
  created_at timestamptz not null default now()
);
create index saves_user_idx on public.saves(user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger cities_updated_at before update on public.cities for each row execute function public.set_updated_at();
create trigger trips_updated_at before update on public.trips for each row execute function public.set_updated_at();
create trigger memories_updated_at before update on public.memories for each row execute function public.set_updated_at();
create trigger friendships_updated_at before update on public.friendships for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  theme_keys public.wall_theme[] := array['strawberry','butter','sky','mint','lavender']::public.wall_theme[];
  theme_index integer;
begin
  theme_index := (get_byte(decode(md5(new.id::text), 'hex'), 0) % 5) + 1;
  insert into public.profiles (id, display_name, username, avatar_url, wall_theme)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    null,
    new.raw_user_meta_data ->> 'avatar_url',
    theme_keys[theme_index]
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.cities enable row level security;
alter table public.trips enable row level security;
alter table public.memories enable row level security;
alter table public.friendships enable row level security;
alter table public.saves enable row level security;

create policy "public profiles are readable" on public.profiles for select
  using (visibility = 'public' or auth.uid() = id);
create policy "owners update profile" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

create policy "public cities are readable" on public.cities for select
  using (visibility = 'public' or auth.uid() = user_id);
create policy "owners create cities" on public.cities for insert
  with check (auth.uid() = user_id);
create policy "owners update cities" on public.cities for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owners delete cities" on public.cities for delete
  using (auth.uid() = user_id);

create policy "public trips are readable" on public.trips for select
  using (visibility = 'public' or auth.uid() = user_id);
create policy "owners manage trips" on public.trips for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "public memories are readable" on public.memories for select
  using (visibility = 'public' or auth.uid() = user_id);
create policy "owners manage memories" on public.memories for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "participants read friendships" on public.friendships for select
  using (auth.uid() = user_a or auth.uid() = user_b);
create policy "participants create friendships" on public.friendships for insert
  with check (auth.uid() = requested_by and (auth.uid() = user_a or auth.uid() = user_b));
create policy "participants update friendships" on public.friendships for update
  using (auth.uid() = user_a or auth.uid() = user_b);
create policy "participants delete friendships" on public.friendships for delete
  using (auth.uid() = user_a or auth.uid() = user_b);

create policy "owners manage saves" on public.saves for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('memories', 'memories', false, 12582912, array['image/jpeg','image/png','image/webp','image/heic','image/heif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "owners upload memory files" on storage.objects for insert to authenticated
  with check (bucket_id = 'memories' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "owners read memory files" on storage.objects for select to authenticated
  using (bucket_id = 'memories' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "owners update memory files" on storage.objects for update to authenticated
  using (bucket_id = 'memories' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "owners delete memory files" on storage.objects for delete to authenticated
  using (bucket_id = 'memories' and (storage.foldername(name))[1] = auth.uid()::text);
