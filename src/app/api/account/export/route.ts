import { requireUser } from "@/lib/auth";
import { json, route } from "@/lib/http";
import { exportAccount } from "@/services/account";

export const GET = route(async (req) => {
  const user = await requireUser(req);
  return json(await exportAccount(user), { headers: { "Content-Disposition": 'attachment; filename="likya-my-data.json"' } });
});
