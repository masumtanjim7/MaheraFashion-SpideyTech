"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@/types";
import { getAdminUsers, updateUser } from "@/services/admin.service";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3000);
  };

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminUsers({ search });
      setUsers(res.data);
    } catch (e) {
      showToast("err", e instanceof Error ? e.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 200);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const patchUser = async (id: string, patch: { role?: "user" | "admin"; isBlocked?: boolean }) => {
    try {
      const res = await updateUser(id, patch);
      setUsers((prev) => prev.map((u) => (u._id === id ? res.data : u)));
      showToast("ok", "User updated");
    } catch (e) {
      showToast("err", e instanceof Error ? e.message : "Update failed");
    }
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div
          className={`fixed inset-x-4 bottom-24 z-50 rounded-xl px-4 py-3 text-center text-sm font-medium text-white shadow-lg sm:inset-x-auto sm:right-5 sm:text-left lg:bottom-5 ${
            toast.type === "ok" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-white p-4">
        <h2 className="font-serif text-xl font-semibold text-brand-700">Registered Users ({users.length})</h2>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, or phone"
          className="w-full max-w-xs rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
        />
      </div>

      {/* Mobile User App Cards (< md) */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          <div className="glass-surface rounded-2xl p-8 text-center text-sm text-foreground/50">Loading users...</div>
        ) : (
          users.map((u) => (
            <div key={u._id} className="glass-surface space-y-3 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-brand-700">{u.name}</p>
                  <p className="truncate text-xs text-foreground/60">{u.email}</p>
                  {u.phone && <p className="mt-0.5 text-xs text-foreground/70">{u.phone}</p>}
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    u.isVerified ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {u.isVerified ? "Verified" : "Unverified"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-brand-100 pt-2.5">
                <select
                  aria-label="User role"
                  value={u.role}
                  onChange={(e) => patchUser(u._id, { role: e.target.value as "user" | "admin" })}
                  className="rounded-lg border border-brand-200 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize outline-none"
                >
                  <option value="user">Role: User</option>
                  <option value="admin">Role: Admin</option>
                </select>
                <button
                  onClick={() => patchUser(u._id, { isBlocked: !u.isBlocked })}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    u.isBlocked
                      ? "bg-red-100 text-red-700"
                      : "border border-brand-200 bg-white text-brand-700"
                  }`}
                >
                  {u.isBlocked ? "Blocked (Unblock)" : "Active (Block)"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table (md+) */}
      <div className="hidden overflow-hidden rounded-2xl border border-brand-100 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-brand-100 bg-brand-50/60 text-xs uppercase tracking-wider text-brand-700">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Verified</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-foreground/50">
                    Loading users...
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-brand-50/30">
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{u.name}</p>
                      <p className="text-xs text-foreground/50">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-foreground/70">{u.phone || "—"}</td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        onChange={(e) => patchUser(u._id, { role: e.target.value as "user" | "admin" })}
                        className="rounded-lg border border-brand-200 bg-white px-2.5 py-1 text-xs font-semibold capitalize outline-none"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          u.isVerified ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {u.isVerified ? "Verified" : "Unverified"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => patchUser(u._id, { isBlocked: !u.isBlocked })}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                          u.isBlocked
                            ? "bg-red-100 text-red-700 hover:bg-red-200"
                            : "border border-brand-200 text-brand-700 hover:bg-brand-50"
                        }`}
                      >
                        {u.isBlocked ? "Blocked (Unblock)" : "Active (Block)"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
