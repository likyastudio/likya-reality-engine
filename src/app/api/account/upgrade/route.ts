import { requireUser } from "@/lib/auth";
import { readJson, route } from "@/lib/http";
import { signedIn } from "@/lib/respond";
import { upgradeSchema } from "@/lib/validation";
import { upgradeGuest } from "@/services/account";

export const POST = route(async (req) => {
  const user = await requireUser(req);
  return signedIn(await upgradeGuest(user, await readJson(req, upgradeSchema)), null);
});
