import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { createServiceRoleClient } from "@/lib/supabase-server";

export async function GET(req: Request) {
  const session = await requireAdminSession(req);
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) {
    return NextResponse.json({ ok: false, error: "Unable to load activity logs" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, logs: data || [] });
}
