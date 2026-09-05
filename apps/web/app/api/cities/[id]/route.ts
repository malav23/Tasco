import { NextResponse } from "next/server";
import { updateCitySchema } from "@elsewhere/contracts";
import { apiError } from "@/lib/api";
import { hasSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!hasSupabaseEnv) return NextResponse.json({ error: "Demo mode is read-only" }, { status: 409 });
    const [input, { id }] = await Promise.all([updateCitySchema.parseAsync(await request.json()), params]);
    const supabase = await createClient(request);
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.dateLabel !== undefined && { date_label: input.dateLabel }),
      ...(input.note !== undefined && { note: input.note }),
      ...(input.featured !== undefined && { featured: input.featured }),
      ...(input.sortOrder !== undefined && { sort_order: input.sortOrder }),
      ...(input.visibility !== undefined && { visibility: input.visibility }),
      ...(input.cityTheme !== undefined && { city_theme: input.cityTheme }),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase.from("cities").update(payload).eq("id", id).eq("user_id", auth.user.id).select().single();
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!hasSupabaseEnv) return NextResponse.json({ error: "Demo mode is read-only" }, { status: 409 });
    const { id } = await params;
    const supabase = await createClient(request);
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { error } = await supabase.from("cities").delete().eq("id", id).eq("user_id", auth.user.id);
    if (error) throw error;
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return apiError(error);
  }
}
