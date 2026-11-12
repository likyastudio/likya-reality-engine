import { UsersTable } from "@/components/admin/UsersTable";
import { requireStaff } from "@/lib/server";
import { listUsers } from "@/services/admin";

export default async function AdminUsersPage() {
  const { t, user } = await requireStaff("/admin/users", ["admin"]);
  const users = await listUsers();
  return (
    <div>
      <h1 className="text-4xl font-semibold">{t("admin.users")}</h1>
      <p className="muted mt-1 text-sm">{t("admin.count", { n: users.length })}</p>
      <div className="mt-6">
        <UsersTable users={users} selfId={user.id} />
      </div>
    </div>
  );
}
