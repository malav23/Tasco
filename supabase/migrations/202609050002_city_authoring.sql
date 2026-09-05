alter table public.cities
  add column sound_storage_path text,
  add column sound_label text check (char_length(sound_label) <= 80);

create table public.city_stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  city_id uuid not null references public.cities(id) on delete cascade,
  memory_id uuid references public.memories(id) on delete set null,
  title text check (char_length(title) <= 100),
  body text not null check (char_length(body) between 1 and 2000),
  occurred_on date,
  visibility public.content_visibility not null default 'public',
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index city_stories_city_idx on public.city_stories(city_id, sort_order);
create trigger city_stories_updated_at before update on public.city_stories for each row execute function public.set_updated_at();

create table public.city_tags (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete cascade,
  tagged_user_id uuid not null references public.profiles(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (city_id, tagged_user_id)
);
create index city_tags_user_idx on public.city_tags(tagged_user_id);

create table public.memory_tags (
  id uuid primary key default gen_random_uuid(),
  memory_id uuid not null references public.memories(id) on delete cascade,
  tagged_user_id uuid not null references public.profiles(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (memory_id, tagged_user_id)
);
create index memory_tags_user_idx on public.memory_tags(tagged_user_id);

alter table public.city_stories enable row level security;
alter table public.city_tags enable row level security;
alter table public.memory_tags enable row level security;

create policy "public stories are readable" on public.city_stories for select
  using (visibility = 'public' or auth.uid() = user_id);
create policy "owners manage stories" on public.city_stories for all
  using (auth.uid() = user_id) with check (
    auth.uid() = user_id and exists (
      select 1 from public.cities where cities.id = city_stories.city_id and cities.user_id = auth.uid()
    )
  );

create policy "city tags are readable" on public.city_tags for select
  using (
    auth.uid() = tagged_user_id or auth.uid() = created_by or exists (
      select 1 from public.cities where cities.id = city_tags.city_id and cities.visibility = 'public'
    )
  );
create policy "city owners create tags" on public.city_tags for insert
  with check (auth.uid() = created_by and exists (
    select 1 from public.cities where cities.id = city_tags.city_id and cities.user_id = auth.uid()
  ));
create policy "owners or tagged users remove city tags" on public.city_tags for delete
  using (auth.uid() = created_by or auth.uid() = tagged_user_id);

create policy "memory tags are readable" on public.memory_tags for select
  using (
    auth.uid() = tagged_user_id or auth.uid() = created_by or exists (
      select 1 from public.memories where memories.id = memory_tags.memory_id and memories.visibility = 'public'
    )
  );
create policy "memory owners create tags" on public.memory_tags for insert
  with check (auth.uid() = created_by and exists (
    select 1 from public.memories where memories.id = memory_tags.memory_id and memories.user_id = auth.uid()
  ));
create policy "owners or tagged users remove memory tags" on public.memory_tags for delete
  using (auth.uid() = created_by or auth.uid() = tagged_user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('city-sounds', 'city-sounds', false, 20971520, array['audio/mpeg','audio/mp4','audio/wav','audio/x-wav','audio/aac','audio/ogg'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "owners upload city sounds" on storage.objects for insert to authenticated
  with check (bucket_id = 'city-sounds' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "owners read city sounds" on storage.objects for select to authenticated
  using (bucket_id = 'city-sounds' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "owners replace city sounds" on storage.objects for update to authenticated
  using (bucket_id = 'city-sounds' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "owners delete city sounds" on storage.objects for delete to authenticated
  using (bucket_id = 'city-sounds' and (storage.foldername(name))[1] = auth.uid()::text);
