import { cache } from "react";
import { demoWorld } from "@/lib/demo-data";
import { hasSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { City, Memory, PersonTag, Story, ThemeKey, World } from "@/lib/types";

type ProfileRow = {
  id: string;
  display_name: string | null;
  username: string | null;
  bio: string | null;
  wall_theme: ThemeKey | null;
  travel_archetype: string | null;
};

type CityRow = {
  id: string;
  slug: string;
  name: string;
  country: string;
  country_code: string;
  date_label: string | null;
  note: string | null;
  stamp: string | null;
  rotation: number | null;
  accent: string | null;
  featured: boolean;
  city_theme: ThemeKey | null;
  sound_storage_path: string | null;
  sound_label: string | null;
};

type StoryRow = { id: string; city_id: string; title: string | null; body: string; occurred_on: string | null };
type TagRow = { id: string; tagged_user_id: string };
type CityTagRow = TagRow & { city_id: string };
type MemoryTagRow = TagRow & { memory_id: string };
type TaggedProfileRow = { id: string; display_name: string | null; username: string | null; avatar_url: string | null };

type MemoryRow = {
  id: string;
  city_id: string;
  image_url: string | null;
  storage_path: string | null;
  alt_text: string | null;
  caption: string | null;
  place_name: string | null;
  captured_at: string | null;
  orientation: Memory["orientation"] | null;
};

export const getWorld = cache(async (): Promise<World> => {
  if (!hasSupabaseEnv) return demoWorld;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return demoWorld;

  const [{ data: rawProfile }, { data: rawCities }] = await Promise.all([
    supabase.from("profiles").select("id, display_name, username, bio, wall_theme, travel_archetype").eq("id", auth.user.id).single(),
    supabase.from("cities").select("id, slug, name, country, country_code, date_label, note, stamp, rotation, accent, featured, city_theme, sound_storage_path, sound_label").eq("user_id", auth.user.id).order("sort_order"),
  ]);

  const profile = rawProfile as ProfileRow | null;
  const cityRows = (rawCities ?? []) as CityRow[];
  const cityIds = cityRows.map((city) => city.id);
  let memoryRows: MemoryRow[] = [];
  let storyRows: StoryRow[] = [];
  let cityTagRows: CityTagRow[] = [];
  let memoryTagRows: MemoryTagRow[] = [];
  let taggedProfiles: TaggedProfileRow[] = [];

  if (cityIds.length) {
    const [{ data: memories }, { data: stories }, { data: cityTags }] = await Promise.all([
      supabase.from("memories").select("id, city_id, image_url, storage_path, alt_text, caption, place_name, captured_at, orientation").in("city_id", cityIds).order("sort_order"),
      supabase.from("city_stories").select("id, city_id, title, body, occurred_on").in("city_id", cityIds).order("sort_order"),
      supabase.from("city_tags").select("id, city_id, tagged_user_id").in("city_id", cityIds),
    ]);
    memoryRows = (memories ?? []) as MemoryRow[];
    storyRows = (stories ?? []) as StoryRow[];
    cityTagRows = (cityTags ?? []) as CityTagRow[];
    const memoryIds = memoryRows.map((memory) => memory.id);
    if (memoryIds.length) {
      const { data } = await supabase.from("memory_tags").select("id, memory_id, tagged_user_id").in("memory_id", memoryIds);
      memoryTagRows = (data ?? []) as MemoryTagRow[];
    }
    const taggedIds = [...new Set([...cityTagRows, ...memoryTagRows].map((tag) => tag.tagged_user_id))];
    if (taggedIds.length) {
      const { data } = await supabase.from("profiles").select("id, display_name, username, avatar_url").in("id", taggedIds);
      taggedProfiles = (data ?? []) as TaggedProfileRow[];
    }
  }

  if (!profile || cityRows.length === 0) return demoWorld;

  const signedUrls = new Map<string, string>();
  const privatePaths = memoryRows.flatMap((memory) => memory.storage_path ? [memory.storage_path] : []);
  if (privatePaths.length) {
    const { data } = await supabase.storage.from("memories").createSignedUrls(privatePaths, 3600);
    data?.forEach((item, index) => {
      if (item.signedUrl) signedUrls.set(privatePaths[index], item.signedUrl);
    });
  }

  const soundUrls = new Map<string, string>();
  const soundPaths = cityRows.flatMap((city) => city.sound_storage_path ? [city.sound_storage_path] : []);
  if (soundPaths.length) {
    const { data } = await supabase.storage.from("city-sounds").createSignedUrls(soundPaths, 3600);
    data?.forEach((item, index) => item.signedUrl && soundUrls.set(soundPaths[index], item.signedUrl));
  }

  const personFor = (tag: TagRow): PersonTag | null => {
    const person = taggedProfiles.find((profile) => profile.id === tag.tagged_user_id);
    if (!person?.username) return null;
    const name = person.display_name ?? person.username;
    return { id: tag.id, username: person.username, name, initials: name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(), avatarUrl: person.avatar_url ?? undefined };
  };

  const cities: City[] = cityRows.map((city) => ({
    id: city.id,
    slug: city.slug,
    name: city.name,
    country: city.country,
    countryCode: city.country_code,
    dateLabel: city.date_label ?? "",
    note: city.note ?? undefined,
    stamp: city.stamp ?? undefined,
    rotation: city.rotation ?? 0,
    accent: city.accent ?? "#df4b35",
    theme: city.city_theme ?? "strawberry",
    featured: city.featured,
    soundUrl: city.sound_storage_path ? soundUrls.get(city.sound_storage_path) : undefined,
    soundLabel: city.sound_label ?? undefined,
    stories: storyRows.filter((story) => story.city_id === city.id).map((story): Story => ({ id: story.id, title: story.title ?? undefined, body: story.body, occurredOn: story.occurred_on ?? undefined })),
    taggedPeople: cityTagRows.filter((tag) => tag.city_id === city.id).map(personFor).filter((person): person is PersonTag => person !== null),
    memories: memoryRows
      .filter((memory) => memory.city_id === city.id)
      .map((memory) => ({
        id: memory.id,
        imageUrl: memory.storage_path ? (signedUrls.get(memory.storage_path) ?? "") : (memory.image_url ?? ""),
        alt: memory.alt_text ?? `${city.name} travel memory`,
        caption: memory.caption ?? undefined,
        place: memory.place_name ?? undefined,
        capturedAt: memory.captured_at
          ? new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(memory.captured_at))
          : undefined,
        orientation: memory.orientation ?? "landscape",
        taggedPeople: memoryTagRows.filter((tag) => tag.memory_id === memory.id).map(personFor).filter((person): person is PersonTag => person !== null),
      })),
  }));

  const countries = new Set(cities.map((city) => city.countryCode));
  const name = profile.display_name ?? "Traveller";

  return {
    profile: {
      id: profile.id,
      name,
      username: profile.username ?? auth.user.id.slice(0, 8),
      initials: name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
      bio: profile.bio ?? "A life remembered by place.",
      theme: profile.wall_theme ?? "strawberry",
      archetype: profile.travel_archetype ?? "City collector",
      cityCount: cities.length,
      countryCount: countries.size,
    },
    cities,
  };
});
