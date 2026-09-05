import { NextResponse } from "next/server";
import { usernameSchema } from "@elsewhere/contracts";
import { hasSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const value = new URL(request.url).searchParams.get("value") ?? "";
  const parsed = usernameSchema.safeParse(value);
  if (!parsed.success) return NextResponse.json({ available: false, reason: "Use 3–30 lowercase letters, numbers, or underscores." });
  if (!hasSupabaseEnv) return NextResponse.json({ available: parsed.data !== "elsewhere", demo: true });
  const supabase = await createClient(request);
  const { count, error } = await supabase.from("profiles").select("id", { head: true, count: "exact" }).eq("username", parsed.data);
  if (error) return NextResponse.json({ available: false, reason: error.message }, { status: 500 });
  return NextResponse.json({ available: count === 0 });
}

export async function PUT(request: Request) {
  if (!hasSupabaseEnv) return NextResponse.json({ ok: true, demo: true });
  const body = await request.json();
  const parsed = usernameSchema.safeParse(body.username);
  if (!parsed.success) return NextResponse.json({ error: "Invalid username" }, { status: 400 });
  const supabase = await createClient(request);
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { error } = await supabase.from("profiles").update({ username: parsed.data, updated_at: new Date().toISOString() }).eq("id", auth.user.id);
  if (error?.code === "23505") return NextResponse.json({ error: "Username is already taken" }, { status: 409 });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, username: parsed.data });
}
