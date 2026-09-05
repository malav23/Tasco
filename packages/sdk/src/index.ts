import type {
  City,
  CreateCityInput,
  CreateMemoryInput,
  CreateStoryInput,
  Profile,
  TagPersonInput,
  UpdateCityInput,
  UpdateProfileInput,
  UsernameAvailability,
} from "@elsewhere/contracts";

export type ElsewhereClientOptions = {
  baseUrl: string;
  accessToken?: string;
  getAccessToken?: () => string | null | undefined | Promise<string | null | undefined>;
  fetch?: typeof globalThis.fetch;
};

export class ElsewhereApiError extends Error {
  constructor(public status: number, message: string, public payload?: unknown) {
    super(message);
    this.name = "ElsewhereApiError";
  }
}

export function createElsewhereClient(options: ElsewhereClientOptions) {
  const fetcher = options.fetch ?? globalThis.fetch;
  const baseUrl = options.baseUrl.replace(/\/$/, "");

  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = options.getAccessToken ? await options.getAccessToken() : options.accessToken;
    const headers = new Headers(init.headers);
    if (token) headers.set("authorization", `Bearer ${token}`);
    if (init.body && !(init.body instanceof FormData)) headers.set("content-type", "application/json");
    const response = await fetcher(`${baseUrl}${path}`, { ...init, headers });
    if (response.status === 204) return undefined as T;
    const payload = await response.json().catch(() => undefined);
    if (!response.ok) {
      const message = payload && typeof payload === "object" && "error" in payload ? String(payload.error) : `Request failed (${response.status})`;
      throw new ElsewhereApiError(response.status, message, payload);
    }
    return payload as T;
  }

  return {
    getProfile: () => request<Profile>("/api/profile"),
    updateProfile: (input: UpdateProfileInput) => request<Profile>("/api/profile", { method: "PATCH", body: JSON.stringify(input) }),
    checkUsername: (username: string) => request<UsernameAvailability>(`/api/username?value=${encodeURIComponent(username)}`),
    claimUsername: (username: string) => request<{ ok: true; username: string }>("/api/username", { method: "PUT", body: JSON.stringify({ username }) }),
    listCities: () => request<City[]>("/api/cities"),
    createCity: (input: CreateCityInput) => request<City>("/api/cities", { method: "POST", body: JSON.stringify(input) }),
    updateCity: (cityId: string, input: UpdateCityInput) => request<City>(`/api/cities/${cityId}`, { method: "PATCH", body: JSON.stringify(input) }),
    deleteCity: (cityId: string) => request<void>(`/api/cities/${cityId}`, { method: "DELETE" }),
    createMemory: (input: CreateMemoryInput) => request<unknown>("/api/memories", { method: "POST", body: JSON.stringify(input) }),
    createStory: (input: CreateStoryInput) => request<unknown>("/api/stories", { method: "POST", body: JSON.stringify(input) }),
    tagPerson: (input: TagPersonInput) => request<unknown>("/api/tags", { method: "POST", body: JSON.stringify(input) }),
    removeTag: (tagId: string, type: TagPersonInput["targetType"]) => request<void>(`/api/tags?id=${encodeURIComponent(tagId)}&type=${type}`, { method: "DELETE" }),
    uploadImage: (file: Blob, filename = "memory.jpg") => {
      const form = new FormData();
      form.append("file", file, filename);
      return request<{ path: string; signedUrl: string }>("/api/upload", { method: "POST", body: form });
    },
    uploadCitySound: (cityId: string, file: Blob, label: string, filename = "city-sound.mp3") => {
      const form = new FormData();
      form.append("cityId", cityId);
      form.append("label", label);
      form.append("file", file, filename);
      return request<{ path: string; signedUrl: string; label: string }>("/api/sound", { method: "POST", body: form });
    },
  };
}
