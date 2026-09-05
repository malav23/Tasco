import { NextResponse } from "next/server";
import { createStorySchema } from "@elsewhere/contracts";
import { apiError } from "@/lib/api";
import { hasSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    if (!hasSupabaseEnv) return NextResponse.json({ ok: true, demo: true }, { status: 201 });
    const input = createStorySchema.parse(await request.json());
    const supabase = await createClient(request);
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { data: city } = await supabase.from("cities").select("id").eq("id", input.cityId).eq("user_id", auth.user.id).single();
    if (!city) return NextResponse.json({ error: "City not found" }, { status: 404 });
    const { count } = await supabase.from("city_stories").select("id", { head: true, count: "exact" }).eq("city_id", input.cityId);
    const { data, error } = await supabase.from("city_stories").insert({ user_id: auth.user.id, city_id: input.cityId, memory_id: input.memoryId, title: input.title, body: input.body, occurred_on: input.occurredOn, sort_order: count ?? 0 }).select().single();
    if (error) throw error;
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
