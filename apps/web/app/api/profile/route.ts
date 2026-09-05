import { NextResponse } from "next/server";
import { updateProfileSchema } from "@elsewhere/contracts";
import { apiError } from "@/lib/api";
import { demoWorld } from "@/lib/demo-data";
import { hasSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  if (!hasSupabaseEnv) return NextResponse.json(demoWorld.profile);
  const supabase = await createClient(request);
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase.from("profiles").select("*").eq("id", auth.user.id).single();
  if (error) return apiError(error);
  return NextResponse.json(data);
}

export async function PATCH(request: Request) {
  try {
    if (!hasSupabaseEnv) return NextResponse.json({ error: "Demo mode is read-only" }, { status: 409 });
    const input = updateProfileSchema.parse(await request.json());
    const supabase = await createClient(request);
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = {
      ...(input.displayName !== undefined && { display_name: input.displayName }),
      ...(input.username !== undefined && { username: input.username }),
      ...(input.bio !== undefined && { bio: input.bio }),
      ...(input.wallTheme !== undefined && { wall_theme: input.wallTheme }),
      ...(input.visibility !== undefined && { visibility: input.visibility }),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase.from("profiles").update(payload).eq("id", auth.user.id).select().single();
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return apiError(error);
  }
}
