import { NextResponse } from "next/server";
import { hasSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const MAX_SOUND_SIZE = 20 * 1024 * 1024;

export async function POST(request: Request) {
  if (!hasSupabaseEnv) return NextResponse.json({ ok: true, demo: true }, { status: 201 });
  const supabase = await createClient(request);
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await request.formData();
  const file = form.get("file");
  const cityId = String(form.get("cityId") ?? "");
  const label = String(form.get("label") ?? "City sound").slice(0, 80);
  if (!(file instanceof File)) return NextResponse.json({ error: "An audio file is required" }, { status: 400 });
  if (!file.type.startsWith("audio/")) return NextResponse.json({ error: "Only audio files are supported" }, { status: 415 });
  if (file.size > MAX_SOUND_SIZE) return NextResponse.json({ error: "Audio exceeds the 20 MB limit" }, { status: 413 });
  const { data: city } = await supabase.from("cities").select("id, sound_storage_path").eq("id", cityId).eq("user_id", auth.user.id).single();
  if (!city) return NextResponse.json({ error: "City not found" }, { status: 404 });
  const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "mp3";
  const path = `${auth.user.id}/${cityId}/${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await supabase.storage.from("city-sounds").upload(path, file, { cacheControl: "3600", upsert: false });
  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 400 });
  const { error: updateError } = await supabase.from("cities").update({ sound_storage_path: path, sound_label: label }).eq("id", cityId).eq("user_id", auth.user.id);
  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 400 });
  if (city.sound_storage_path) await supabase.storage.from("city-sounds").remove([city.sound_storage_path]);
  const { data, error: signError } = await supabase.storage.from("city-sounds").createSignedUrl(path, 3600);
  if (signError) return NextResponse.json({ error: signError.message }, { status: 400 });
  return NextResponse.json({ path, signedUrl: data.signedUrl, label }, { status: 201 });
}
