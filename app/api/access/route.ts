import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase-server";
import { createSessionToken, sessionCookie } from "@/lib/session";

const sharedCodes: Record<string, string | undefined> = {
  parent: process.env.PARENT_CODE,
  student: process.env.STUDENT_CODE,
  teacher: process.env.TEACHER_CODE,
};

const personalRoles = ["owner", "manager", "staff"];
const loginError = "Wrong name, role, or PIN";

export async function POST(req: Request) {
  const body = await req.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const role = typeof body.role === "string" ? body.role : "";
  const code = typeof body.code === "string" ? body.code.trim() : "";
  if (!name || !role) {
    return NextResponse.json({ ok: false, error: loginError }, { status: 401 });
  }

  const supabase = createServiceRoleClient();

  if (personalRoles.includes(role)) {
    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json({ ok: false, error: loginError }, { status: 401 });
    }
    const { data, error } = await supabase.rpc("verify_approved_person", {
      p_name: name,
      p_role: role,
      p_pin: code,
    });
    if (error) {
      return NextResponse.json({ ok: false, error: "Unable to enter right now" }, { status: 500 });
    }
    const person = Array.isArray(data) ? data[0] : data;
    if (!person?.ok || !person.person_id || !person.display_name || !person.role) {
      return NextResponse.json({ ok: false, error: loginError }, { status: 401 });
    }

    const { error: logError } = await supabase.from("activity_logs").insert({
      user_email: person.display_name,
      role: person.role,
      action: "login",
      details: "Entered with personal PIN",
    });
    if (logError) {
      return NextResponse.json({ ok: false, error: "Unable to enter right now" }, { status: 500 });
    }

    const token = await createSessionToken({
      sub: person.person_id,
      name: person.display_name,
      role: person.role,
    });
    const response = NextResponse.json({
      ok: true,
      name: person.display_name,
      role: person.role,
    });
    response.headers.set("Set-Cookie", sessionCookie(token));
    return response;
  }

  const expectedCode = sharedCodes[role];
  if (!expectedCode || code.toUpperCase() !== expectedCode.trim().toUpperCase()) {
    return NextResponse.json({ ok: false, error: "Wrong name, role, or code" }, { status: 401 });
  }
  const { error } = await supabase.from("activity_logs").insert({
    user_email: name,
    role,
    action: "login",
    details: "Entered with access code",
  });
  if (error) {
    return NextResponse.json({ ok: false, error: "Unable to enter right now" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, name, role });
}