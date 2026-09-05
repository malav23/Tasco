import { NextResponse } from "next/server";
import { createCitySchema, themeKeys } from "@elsewhere/contracts";
import { apiError, slugify } from "@/lib/api";
import { demoWorld } from "@/lib/demo-data";
import { hasSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  if (!hasSupabaseEnv) return NextResponse.json(demoWorld.cities);
  const supabase = await createClient(request);
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase.from("cities").select("*, memories(*)").eq("user_id", auth.user.id).order("sort_order");
  if (error) return apiError(error);
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  try {
    if (!hasSupabaseEnv) return NextResponse.json({ error: "Demo mode is read-only" }, { status: 409 });
    const input = createCitySchema.parse(await request.json());
    const supabase = await createClient(request);
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { count } = await supabase.from("cities").select("id", { count: "exact", head: true }).eq("user_id", auth.user.id);
    const { data, error } = await supabase.from("cities").insert({
      user_id: auth.user.id,
      name: input.name,
      slug: `${slugify(input.name)}-${crypto.randomUUID().slice(0, 6)}`,
      country: input.country,
      country_code: input.countryCode,
      date_label: input.dateLabel,
      note: input.note,
      featured: input.featured ?? count === 0,
      city_theme: themeKeys[(count ?? 0) % themeKeys.length],
      sort_order: count ?? 0,
    }).select().single();
    if (error) throw error;
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
