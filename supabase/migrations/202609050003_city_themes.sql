alter table public.cities
  add column city_theme public.wall_theme;

update public.cities
set city_theme = case (abs(hashtext(id::text)) % 5)
  when 0 then 'strawberry'::public.wall_theme
  when 1 then 'butter'::public.wall_theme
  when 2 then 'sky'::public.wall_theme
  when 3 then 'mint'::public.wall_theme
  else 'lavender'::public.wall_theme
end
where city_theme is null;

alter table public.cities
  alter column city_theme set default 'strawberry',
  alter column city_theme set not null;
