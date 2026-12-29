import { NextResponse, type NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/session";

export const config = {
  matcher: "/admin/:path*",
};

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("isaac_session")?.value;
  const session = token ? await verifySessionToken(token) : null;
  if (!session || !["owner", "manager", "staff"].includes(session.role)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}
