"use client";

import { useState } from "react";
import { api, errorCode } from "@/lib/client";
import { useI18n } from "../I18nProvider";
import { useToast } from "../Toaster";

export interface AdminUserRow {
  id: string;
  displayName: string;
  email: string | null;
  role: "player" | "editor" | "admin";
  isGuest: boolean;
  createdAt: number;
  lastActiveAt: number;
  disabled: boolean;
}

export function UsersTable({ users: initial, selfId }: { users: AdminUserRow[]; selfId: string }) {
  const { t, locale, err } = useI18n();
  const toast = useToast();
  const [users, setUsers] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const fmt = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-GB", { dateStyle: "medium" });

  const patch = async (id: string, body: { role?: string; disabled?: boolean }) => {
    setBusy(id);
    try {
      const res = await api<{ user: AdminUserRow }>(`/api/admin/users/${id}`, { method: "PATCH", body });
      setUsers((list) => list.map((u) => (u.id === id ? res.user : u)));
      toast({ title: t("settings.saved"), tone: "success" });
    } catch (e) {
      toast({ title: err(errorCode(e)), tone: "error" });
    } finally {
      setBusy(null);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm(t("admin.confirmDeleteUser"))) return;
    setBusy(id);
    try {
      await api(`/api/admin/users/${id}`, { method: "DELETE" });
      setUsers((list) => list.filter((u) => u.id !== id));
    } catch (e) {
      toast({ title: err(errorCode(e)), tone: "error" });
    } finally {
      setBusy(null);
    }
  };

  const q = filter.trim().toLowerCase();
  const shown = q ? users.filter((u) => u.displayName.toLowerCase().includes(q) || (u.email ?? "").includes(q)) : users;

  return (
    <div>
      <label htmlFor="user-filter" className="label">{t("admin.searchUsers")}</label>
      <input id="user-filter" className="field max-w-sm" value={filter} onChange={(e) => setFilter(e.target.value)} />
      <div className="card mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">{t("admin.users")}</caption>
          <thead className="muted border-b border-[var(--line)] text-xs uppercase tracking-wider">
            <tr>
              <th scope="col" className="px-4 py-3">{t("auth.displayName")}</th>
              <th scope="col" className="px-4 py-3">{t("auth.email")}</th>
              <th scope="col" className="px-4 py-3">{t("admin.role")}</th>
              <th scope="col" className="px-4 py-3">{t("admin.lastActive")}</th>
              <th scope="col" className="px-4 py-3"><span className="sr-only">{t("admin.actions")}</span></th>
            </tr>
          </thead>
          <tbody>
            {shown.map((u) => (
              <tr key={u.id} className="border-b border-[var(--line)] last:border-0" data-testid="user-row">
                <th scope="row" className="px-4 py-3 font-semibold">
                  {u.displayName}
                  {u.id === selfId && <span className="chip chip-on ml-2">{t("admin.you")}</span>}
                  {u.disabled && <span className="chip chip-warn ml-2">{t("admin.disabled")}</span>}
                </th>
                <td className="muted px-4 py-3">{u.isGuest ? t("admin.guest") : u.email}</td>
                <td className="px-4 py-3">
                  <label className="sr-only" htmlFor={`role-${u.id}`}>{t("admin.role")}: {u.displayName}</label>
                  <select id={`role-${u.id}`} className="field !min-h-9 !py-1" value={u.role} disabled={u.id === selfId || u.isGuest || busy === u.id} onChange={(e) => patch(u.id, { role: e.target.value })}>
                    <option value="player">player</option>
                    <option value="editor">editor</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="muted px-4 py-3">{fmt.format(u.lastActiveAt)}</td>
                <td className="px-4 py-3 text-right">
                  {u.id !== selfId && (
                    <span className="inline-flex gap-3">
                      <button type="button" className="text-gold-300 underline" disabled={busy === u.id} onClick={() => patch(u.id, { disabled: !u.disabled })}>
                        {u.disabled ? t("admin.enable") : t("admin.disable")}
                      </button>
                      <button type="button" className="text-[#ffc5b5] underline" disabled={busy === u.id} onClick={() => remove(u.id)}>{t("admin.delete")}</button>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="muted p-6 text-center">{t("admin.noUsers")}</p>}
      </div>
      <p className="muted mt-3 text-xs">{t("admin.usersPrivacy")}</p>
    </div>
  );
}
