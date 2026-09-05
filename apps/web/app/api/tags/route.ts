import { NextResponse } from "next/server";
import { tagPersonSchema } from "@elsewhere/contracts";
import { apiError } from "@/lib/api";
import { hasSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    if (!hasSupabaseEnv) return NextResponse.json({ ok: true, demo: true }, { status: 201 });
    const input = tagPersonSchema.parse(await request.json());
    const supabase = await createClient(request);
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { data: tagged } = await supabase.from("profiles").select("id, display_name, username, avatar_url").eq("username", input.username).single();
    if (!tagged) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const targetTable = input.targetType === "city" ? "cities" : "memories";
    const { data: target } = await supabase.from(targetTable).select("id").eq("id", input.targetId).eq("user_id", auth.user.id).single();
    if (!target) return NextResponse.json({ error: `${input.targetType} not found` }, { status: 404 });

    const table = input.targetType === "city" ? "city_tags" : "memory_tags";
    const targetKey = input.targetType === "city" ? "city_id" : "memory_id";
    const { data, error } = await supabase.from(table).insert({ [targetKey]: input.targetId, tagged_user_id: tagged.id, created_by: auth.user.id }).select().single();
    if (error?.code === "23505") return NextResponse.json({ error: "Already tagged" }, { status: 409 });
    if (error) throw error;
    return NextResponse.json({ ...data, person: tagged }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    if (!hasSupabaseEnv) return new NextResponse(null, { status: 204 });
    const id = new URL(request.url).searchParams.get("id");
    const type = new URL(request.url).searchParams.get("type");
    if (!id || (type !== "city" && type !== "memory")) return NextResponse.json({ error: "Tag id and type are required" }, { status: 400 });
    const supabase = await createClient(request);
    const table = type === "city" ? "city_tags" : "memory_tags";
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) throw error;
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return apiError(error);
  }
}
