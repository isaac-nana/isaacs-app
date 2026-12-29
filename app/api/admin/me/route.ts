import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";

export async function GET(req: Request) {
  const session = await requireAdminSession(req);
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({
    ok: true,
    user: { id: session.sub, name: session.name, role: session.role },
  });
}
