import { demoWorld } from "@/lib/demo-data";
import { createAdminClient } from "@/lib/supabase/admin";
import type { City, Memory, PersonTag, Story, ThemeKey, World } from "@/lib/types";

type PublicProfile = { id: string; display_name: string | null; username: string; bio: string | null; wall_theme: ThemeKey; travel_archetype: string | null };
type PublicCity = { id: string; slug: string; name: string; country: string; country_code: string; date_label: string | null; note: string | null; stamp: string | null; rotation: number; accent: string; featured: boolean; city_theme: ThemeKey | null; sound_storage_path: string | null; sound_label: string | null };
type PublicMemory = { id: string; city_id: string; image_url: string | null; storage_path: string | null; alt_text: string; caption: string | null; place_name: string | null; captured_at: string | null; orientation: Memory["orientation"] };
type PublicStory = { id: string; city_id: string; title: string | null; body: string; occurred_on: string | null };
type TagBase = { id: string; tagged_user_id: string };
type PublicCityTag = TagBase & { city_id: string };
type PublicMemoryTag = TagBase & { memory_id: string };
type TagProfile = { id: string; display_name: string | null; username: string | null; avatar_url: string | null };

export async function getPublicWorld(username: string): Promise<World | null> {
  const admin = createAdminClient();
  if (!admin) return username === demoWorld.profile.username ? demoWorld : null;

  const { data: rawProfile } = await admin.from("profiles").select("id, display_name, username, bio, wall_theme, travel_archetype").eq("username", username).eq("visibility", "public").single();
  const profile = rawProfile as PublicProfile | null;
  if (!profile) return null;

  const { data: rawCities } = await admin.from("cities").select("id, slug, name, country, country_code, date_label, note, stamp, rotation, accent, featured, city_theme, sound_storage_path, sound_label").eq("user_id", profile.id).eq("visibility", "public").order("sort_order");
  const cityRows = (rawCities ?? []) as PublicCity[];
  const cityIds = cityRows.map((city) => city.id);
  let memories: PublicMemory[] = [];
  let stories: PublicStory[] = [];
  let cityTags: PublicCityTag[] = [];
  let memoryTags: PublicMemoryTag[] = [];
  let tagProfiles: TagProfile[] = [];
  if (cityIds.length) {
    const [{ data: rawMemories }, { data: rawStories }, { data: rawCityTags }] = await Promise.all([
      admin.from("memories").select("id, city_id, image_url, storage_path, alt_text, caption, place_name, captured_at, orientation").in("city_id", cityIds).eq("visibility", "public").order("sort_order"),
      admin.from("city_stories").select("id, city_id, title, body, occurred_on").in("city_id", cityIds).eq("visibility", "public").order("sort_order"),
      admin.from("city_tags").select("id, city_id, tagged_user_id").in("city_id", cityIds),
    ]);
    memories = (rawMemories ?? []) as PublicMemory[];
    stories = (rawStories ?? []) as PublicStory[];
    cityTags = (rawCityTags ?? []) as PublicCityTag[];
    const memoryIds = memories.map((memory) => memory.id);
    if (memoryIds.length) {
      const { data } = await admin.from("memory_tags").select("id, memory_id, tagged_user_id").in("memory_id", memoryIds);
      memoryTags = (data ?? []) as PublicMemoryTag[];
    }
    const profileIds = [...new Set([...cityTags, ...memoryTags].map((tag) => tag.tagged_user_id))];
    if (profileIds.length) {
      const { data } = await admin.from("profiles").select("id, display_name, username, avatar_url").in("id", profileIds);
      tagProfiles = (data ?? []) as TagProfile[];
    }
  }

  const privatePaths = memories.flatMap((memory) => memory.storage_path ? [memory.storage_path] : []);
  const signed = new Map<string, string>();
  if (privatePaths.length) {
    const { data } = await admin.storage.from("memories").createSignedUrls(privatePaths, 3600);
    data?.forEach((item, index) => item.signedUrl && signed.set(privatePaths[index], item.signedUrl));
  }

  const soundPaths = cityRows.flatMap((city) => city.sound_storage_path ? [city.sound_storage_path] : []);
  const signedSounds = new Map<string, string>();
  if (soundPaths.length) {
    const { data } = await admin.storage.from("city-sounds").createSignedUrls(soundPaths, 3600);
    data?.forEach((item, index) => item.signedUrl && signedSounds.set(soundPaths[index], item.signedUrl));
  }

  const personFor = (tag: TagBase): PersonTag | null => {
    const profile = tagProfiles.find((candidate) => candidate.id === tag.tagged_user_id);
    if (!profile?.username) return null;
    const name = profile.display_name ?? profile.username;
    return { id: tag.id, username: profile.username, name, initials: name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(), avatarUrl: profile.avatar_url ?? undefined };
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
    rotation: city.rotation,
    accent: city.accent,
    theme: city.city_theme ?? "strawberry",
    featured: city.featured,
    soundUrl: city.sound_storage_path ? signedSounds.get(city.sound_storage_path) : undefined,
    soundLabel: city.sound_label ?? undefined,
    stories: stories.filter((story) => story.city_id === city.id).map((story): Story => ({ id: story.id, title: story.title ?? undefined, body: story.body, occurredOn: story.occurred_on ?? undefined })),
    taggedPeople: cityTags.filter((tag) => tag.city_id === city.id).map(personFor).filter((person): person is PersonTag => person !== null),
    memories: memories.filter((memory) => memory.city_id === city.id).map((memory) => ({
      id: memory.id,
      imageUrl: memory.storage_path ? (signed.get(memory.storage_path) ?? "") : (memory.image_url ?? ""),
      alt: memory.alt_text,
      caption: memory.caption ?? undefined,
      place: memory.place_name ?? undefined,
      capturedAt: memory.captured_at ? new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(memory.captured_at)) : undefined,
      orientation: memory.orientation,
      taggedPeople: memoryTags.filter((tag) => tag.memory_id === memory.id).map(personFor).filter((person): person is PersonTag => person !== null),
    })),
  }));

  const name = profile.display_name ?? profile.username;
  return {
    profile: {
      id: profile.id,
      name,
      username: profile.username,
      initials: name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
      bio: profile.bio ?? "A life remembered by place.",
      theme: profile.wall_theme,
      archetype: profile.travel_archetype ?? "City collector",
      cityCount: cities.length,
      countryCount: new Set(cities.map((city) => city.countryCode)).size,
    },
    cities,
  };
}
