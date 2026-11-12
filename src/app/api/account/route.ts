import { clearSessionCookieHeader, requireUser } from "@/lib/auth";
import { json, readJson, route } from "@/lib/http";
import { signedIn } from "@/lib/respond";
import { accountUpdateSchema, deleteAccountSchema } from "@/lib/validation";
import { deleteAccount, updateAccount } from "@/services/account";

export const PATCH = route(async (req) => {
  const user = await requireUser(req);
  const input = await readJson(req, accountUpdateSchema);
  return signedIn(await updateAccount(user, input), null);
});

export const DELETE = route(async (req) => {
  const user = await requireUser(req);
  await readJson(req, deleteAccountSchema);
  await deleteAccount(user);
  return json({ ok: true }, { headers: { "Set-Cookie": clearSessionCookieHeader() } });
});
