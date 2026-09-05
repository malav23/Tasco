import { NextResponse } from "next/server";
import { createMemorySchema } from "@elsewhere/contracts";
import { apiError } from "@/lib/api";
import { hasSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    if (!hasSupabaseEnv) return NextResponse.json({ error: "Demo mode is read-only" }, { status: 409 });
    const input = createMemorySchema.parse(await request.json());
    const supabase = await createClient(request);
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { data: city } = await supabase.from("cities").select("id").eq("id", input.cityId).eq("user_id", auth.user.id).single();
    if (!city) return NextResponse.json({ error: "City not found" }, { status: 404 });
    const { count } = await supabase.from("memories").select("id", { count: "exact", head: true }).eq("city_id", input.cityId);
    const { data, error } = await supabase.from("memories").insert({
      user_id: auth.user.id,
      city_id: input.cityId,
      trip_id: input.tripId,
      image_url: input.imageUrl,
      storage_path: input.storagePath,
      alt_text: input.altText,
      caption: input.caption,
      place_name: input.placeName,
      captured_at: input.capturedAt,
      latitude: input.latitude,
      longitude: input.longitude,
      orientation: input.orientation ?? "landscape",
      sort_order: count ?? 0,
    }).select().single();
    if (error) throw error;
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
