import { z } from "zod";

export const themeKeys = ["strawberry", "butter", "sky", "mint", "lavender"] as const;
export const themeKeySchema = z.enum(themeKeys);
export const visibilitySchema = z.enum(["public", "friends", "private"]);
export const usernameSchema = z.string().trim().toLowerCase().min(3).max(30).regex(/^[a-z0-9_]+$/);

export const createCitySchema = z.object({
  name: z.string().trim().min(1).max(80),
  country: z.string().trim().min(1).max(80),
  countryCode: z.string().trim().length(2).transform((value) => value.toUpperCase()),
  dateLabel: z.string().trim().max(80).optional(),
  note: z.string().trim().max(140).optional(),
  featured: z.boolean().optional(),
});

export const updateCitySchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  dateLabel: z.string().trim().max(80).nullable().optional(),
  note: z.string().trim().max(140).nullable().optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
  visibility: visibilitySchema.optional(),
  cityTheme: themeKeySchema.optional(),
});

export const updateProfileSchema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(),
  username: usernameSchema.optional(),
  bio: z.string().trim().max(180).optional(),
  wallTheme: themeKeySchema.optional(),
  visibility: visibilitySchema.optional(),
});

export const createMemorySchema = z.object({
  cityId: z.string().uuid(),
  tripId: z.string().uuid().nullable().optional(),
  imageUrl: z.string().url().optional(),
  storagePath: z.string().min(5).max(500).optional(),
  altText: z.string().trim().min(1).max(240),
  caption: z.string().trim().max(240).optional(),
  placeName: z.string().trim().max(120).optional(),
  capturedAt: z.string().datetime().optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  orientation: z.enum(["portrait", "landscape", "square"]).optional(),
}).refine((value) => value.imageUrl || value.storagePath, { message: "An image URL or storage path is required" });

export const createStorySchema = z.object({
  cityId: z.string().uuid(),
  memoryId: z.string().uuid().nullable().optional(),
  title: z.string().trim().max(100).optional(),
  body: z.string().trim().min(1).max(2000),
  occurredOn: z.string().date().optional(),
});

export const tagPersonSchema = z.object({
  targetType: z.enum(["city", "memory"]),
  targetId: z.string().uuid(),
  username: usernameSchema,
});

export type ThemeKey = z.infer<typeof themeKeySchema>;
export type Visibility = z.infer<typeof visibilitySchema>;
export type CreateCityInput = z.input<typeof createCitySchema>;
export type UpdateCityInput = z.input<typeof updateCitySchema>;
export type UpdateProfileInput = z.input<typeof updateProfileSchema>;
export type CreateMemoryInput = z.input<typeof createMemorySchema>;
export type CreateStoryInput = z.input<typeof createStorySchema>;
export type TagPersonInput = z.input<typeof tagPersonSchema>;

export type PersonTag = { id: string; username: string; name: string; initials: string; avatarUrl?: string };
export type Story = { id: string; title?: string; body: string; occurredOn?: string };
export type Memory = {
  id: string;
  imageUrl: string;
  alt: string;
  caption?: string;
  place?: string;
  capturedAt?: string;
  orientation?: "portrait" | "landscape" | "square";
  taggedPeople?: PersonTag[];
};
export type City = {
  id: string;
  slug: string;
  name: string;
  country: string;
  countryCode: string;
  dateLabel: string;
  note?: string;
  stamp?: string;
  rotation: number;
  accent: string;
  theme?: ThemeKey;
  featured?: boolean;
  soundUrl?: string;
  soundLabel?: string;
  stories?: Story[];
  taggedPeople?: PersonTag[];
  memories: Memory[];
};
export type Profile = {
  id: string;
  name: string;
  username: string;
  initials: string;
  bio: string;
  theme: ThemeKey;
  archetype: string;
  cityCount: number;
  countryCount: number;
};
export type World = { profile: Profile; cities: City[] };
export type ApiError = { error: string; issues?: unknown };
export type UsernameAvailability = { available: boolean; reason?: string; demo?: boolean };
