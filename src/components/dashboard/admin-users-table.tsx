"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  isActive: boolean;
  barbershop?: { name: string; slug: string } | null;
};

export function AdminUsersTable({ users: initialUsers }: { users: AdminUser[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [error, setError] = useState("");

  async function update(userId: string, payload: Record<string, unknown>) {
    setError("");
    const response = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "No se pudo actualizar el usuario.");
      return;
    }
    setUsers((current) => current.map((user) => (user.id === userId ? { ...user, ...data.user } : user)));
  }

  return (
    <div className="space-y-3">
      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
      <div className="overflow-hidden rounded-3xl border border-stone-200 dark:border-stone-800">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-left dark:bg-stone-900">
            <tr>
              <th className="px-4 py-3">Usuario</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Barbería</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-t border-stone-200 dark:border-stone-800">
                <td className="px-4 py-3">
                  <p className="font-medium">{user.name}</p>
                  <p className="text-stone-500">{user.email}</p>
                </td>
                <td className="px-4 py-3">
                  <Select value={user.role} onChange={(event) => update(user.id, { role: event.target.value })} className="w-44">
                    <option value="CUSTOMER">Cliente</option>
                    <option value="BARBER_SHOP_ADMIN">Admin barbería</option>
                    <option value="SYSTEM_ADMIN">Admin sistema</option>
                  </Select>
                </td>
                <td className="px-4 py-3">{user.barbershop?.name ?? "—"}</td>
                <td className="px-4 py-3"><Badge className={user.isActive ? "bg-green-100 text-green-800 dark:bg-green-950/50 dark:text-green-200" : "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-200"}>{user.isActive ? "Activo" : "Inactivo"}</Badge></td>
                <td className="px-4 py-3">
                  <Button variant={user.isActive ? "danger" : "secondary"} size="sm" onClick={() => update(user.id, { isActive: !user.isActive })}>
                    {user.isActive ? "Desactivar" : "Activar"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
