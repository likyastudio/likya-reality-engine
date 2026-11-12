import { clearSessionCookieHeader, destroySession, sessionToken } from "@/lib/auth";
import { json, route } from "@/lib/http";

export const POST = route(async (req) => {
  await destroySession(sessionToken(req));
  return json({ ok: true }, { headers: { "Set-Cookie": clearSessionCookieHeader() } });
});
