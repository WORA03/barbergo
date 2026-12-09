import { redirect } from "next/navigation";
import { AdminUsersTable } from "@/components/dashboard/admin-users-table";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth";
import { listUsers } from "@/server/services/adminService";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string; role?: string }>;

export default async function AdminUsersPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireRole(["SYSTEM_ADMIN"], "/login");
  const params = await searchParams;
  const users = await listUsers(user, { q: params.q, role: params.role as never });

  const rows = users.map((item) => ({
    id: item.id,
    name: item.name,
    email: item.email,
    phone: item.phone,
    role: item.role,
    isActive: item.isActive,
    barbershop: item.barbershop,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-semibold">Usuarios</h1>
        <p className="text-stone-500">Gestiona cuentas, roles y estados.</p>
      </div>

      <form className="grid gap-3 sm:grid-cols-[1fr_220px_auto]" action="/dashboard/admin/users" method="get">
        <Input name="q" defaultValue={params.q ?? ""} placeholder="Buscar por nombre o email" />
        <Select name="role" defaultValue={params.role ?? ""}>
          <option value="">Todos los roles</option>
          <option value="CUSTOMER">Cliente</option>
          <option value="BARBER_SHOP_ADMIN">Admin barbería</option>
          <option value="SYSTEM_ADMIN">Admin sistema</option>
        </Select>
        <Button type="submit">Filtrar</Button>
      </form>

      <AdminUsersTable users={rows} />
    </div>
  );
}
