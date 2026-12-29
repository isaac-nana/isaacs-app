import { getSessionFromRequest, type AdminSession } from "@/lib/session";

export async function requireAdminSession(request: Request): Promise<AdminSession | null> {
  const session = await getSessionFromRequest(request);
  if (!session || !["owner", "manager", "staff"].includes(session.role)) return null;
  return session;
}
