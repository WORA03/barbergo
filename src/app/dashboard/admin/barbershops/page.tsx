import { AdminBarbershopsTable } from "@/components/dashboard/admin-barbershops-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { requireRole } from "@/lib/auth";
import { listAdminBarbershops } from "@/server/services/adminService";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string; active?: string }>;

export default async function AdminBarbershopsPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireRole(["SYSTEM_ADMIN"], "/login");
  const params = await searchParams;
  const shops = await listAdminBarbershops(user, {
    q: params.q,
    active: params.active === undefined ? undefined : params.active === "true",
  });

  const rows = shops.map((shop) => ({
    id: shop.id,
    name: shop.name,
    slug: shop.slug,
    city: shop.city,
    isActive: shop.isActive,
    owner: shop.owner,
    _count: shop._count,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-semibold">Barberías</h1>
        <p className="text-stone-500">Negocios registrados y su estado operativo.</p>
      </div>

      <form className="grid gap-3 sm:grid-cols-[1fr_180px_auto]" action="/dashboard/admin/barbershops" method="get">
        <Input name="q" defaultValue={params.q ?? ""} placeholder="Buscar por nombre o ciudad" />
        <Select name="active" defaultValue={params.active ?? ""}>
          <option value="">Todas</option>
          <option value="true">Activas</option>
          <option value="false">Inactivas</option>
        </Select>
        <Button type="submit">Filtrar</Button>
      </form>

      <AdminBarbershopsTable barbershops={rows} />
    </div>
  );
}
