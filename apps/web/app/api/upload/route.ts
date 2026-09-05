import { NextResponse } from "next/server";
import { hasSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const MAX_FILE_SIZE = 12 * 1024 * 1024;

export async function POST(request: Request) {
  if (!hasSupabaseEnv) return NextResponse.json({ error: "Demo mode is read-only" }, { status: 409 });
  const supabase = await createClient(request);
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "An image file is required" }, { status: 400 });
  if (!file.type.startsWith("image/")) return NextResponse.json({ error: "Only images are supported" }, { status: 415 });
  if (file.size > MAX_FILE_SIZE) return NextResponse.json({ error: "Image exceeds the 12 MB limit" }, { status: 413 });

  const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${auth.user.id}/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from("memories").upload(path, file, { cacheControl: "31536000", upsert: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  const { data, error: signError } = await supabase.storage.from("memories").createSignedUrl(path, 3600);
  if (signError) return NextResponse.json({ error: signError.message }, { status: 400 });
  return NextResponse.json({ path, signedUrl: data.signedUrl }, { status: 201 });
}
