import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

const codes: Record<string,string|undefined> = {
  owner: process.env.OWNER_CODE,
  manager: process.env.MANAGER_CODE,
  staff: process.env.STAFF_CODE,
  parent: process.env.PARENT_CODE,
  student: process.env.STUDENT_CODE,
  teacher: process.env.TEACHER_CODE,
};

export async function POST(req: Request){
  const {name, role, code} = await req.json();
  if(!name?.trim() || !codes[role] || String(code).trim().toUpperCase() !== codes[role]!.trim().toUpperCase()){
    return NextResponse.json({ok:false,error:"Wrong name, role, or code"},{status:401});
  }
  await supabase.from("activity_logs").insert({
    user_email: name.trim(), role, action: "login", details: "Entered with access code"
  });
  return NextResponse.json({ok:true,name:name.trim(),role});
}