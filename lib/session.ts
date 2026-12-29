export type AdminRole = "owner" | "manager" | "staff";

export type AdminSession = {
  sub: string;
  name: string;
  role: AdminRole;
  exp: number;
};

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const SESSION_COOKIE = "isaac_session";
const SESSION_MAX_AGE = 12 * 60 * 60;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value) throw new Error("SESSION_SECRET is not configured");
  return value;
}

function base64UrlEncode(bytes: Uint8Array) {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(value: string) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/") + padding);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function signingKey() {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function createSessionToken(session: Omit<AdminSession, "exp">) {
  const payload: AdminSession = {
    ...session,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  };
  const encodedPayload = base64UrlEncode(encoder.encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign(
    "HMAC",
    await signingKey(),
    encoder.encode(encodedPayload),
  );
  return `${encodedPayload}.${base64UrlEncode(new Uint8Array(signature))}`;
}

export async function verifySessionToken(token: string): Promise<AdminSession | null> {
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [encodedPayload, encodedSignature] = parts;
  if (!/^[A-Za-z0-9_-]+$/.test(encodedPayload) || !/^[A-Za-z0-9_-]+$/.test(encodedSignature)) {
    return null;
  }

  let payloadBytes: Uint8Array;
  let signatureBytes: Uint8Array;
  try {
    payloadBytes = base64UrlDecode(encodedPayload);
    signatureBytes = base64UrlDecode(encodedSignature);
  } catch {
    return null;
  }
  if (signatureBytes.byteLength !== 32) return null;

  const signatureBuffer = new Uint8Array(signatureBytes.byteLength);
  signatureBuffer.set(signatureBytes);
  const validSignature = await crypto.subtle.verify(
    "HMAC",
    await signingKey(),
    signatureBuffer,
    encoder.encode(encodedPayload),
  );
  if (!validSignature) return null;

  let payload: AdminSession;
  try {
    payload = JSON.parse(decoder.decode(payloadBytes)) as AdminSession;
  } catch {
    return null;
  }
  if (
    typeof payload.sub !== "string" ||
    typeof payload.name !== "string" ||
    !["owner", "manager", "staff"].includes(payload.role) ||
    typeof payload.exp !== "number" ||
    payload.exp <= Math.floor(Date.now() / 1000)
  ) {
    return null;
  }
  return payload;
}

export function getSessionToken(request: Request) {
  const cookieHeader = request.headers.get("cookie") || "";
  const cookie = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  if (!cookie) return null;
  try {
    return decodeURIComponent(cookie.slice(SESSION_COOKIE.length + 1));
  } catch {
    return null;
  }
}

export async function getSessionFromRequest(request: Request) {
  const token = getSessionToken(request);
  return token ? verifySessionToken(token) : null;
}

export function sessionCookie(token: string) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_MAX_AGE}${secure}`;
}

export function clearSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`;
}
