import { db } from "@/lib/db";
import { Card } from "@/components/ui/card";
import { BarbershopMap } from "@/components/maps/barbershop-map";
import { BusinessHours } from "@/components/barbershops/business-hours";
import { DiscoveryFilters } from "@/components/barbershops/discovery-filters";
import { ShopCard } from "@/components/barbershops/shop-card";
import { listBarbershops } from "@/server/services/barbershopService";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function BarbershopsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filters = {
    q: first(params.q),
    city: first(params.city),
    serviceId: first(params.serviceId),
    lat: first(params.lat) ? Number(first(params.lat)) : undefined,
    lng: first(params.lng) ? Number(first(params.lng)) : undefined,
    radiusKm: first(params.radiusKm) ? Number(first(params.radiusKm)) : undefined,
  };

  const [shops, services] = await Promise.all([
    listBarbershops(filters).catch(() => []),
    db.service.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" }, take: 200 }),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-semibold">Descubre barberías</h1>
        <p className="text-stone-500">Filtra por ubicación, ciudad o servicio para encontrar tu próxima cita.</p>
      </div>
      <DiscoveryFilters
        services={services}
        current={{
          q: filters.q ?? "",
          city: filters.city ?? "",
          serviceId: filters.serviceId ?? "",
          lat: filters.lat?.toString() ?? "",
          lng: filters.lng?.toString() ?? "",
        }}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="grid gap-5 md:grid-cols-2">
          {shops.map((shop) => <ShopCard key={shop.id} shop={shop} />)}
          {shops.length === 0 && <Card className="p-8 text-center text-stone-500 md:col-span-2">No se encontraron barberías con esos filtros.</Card>}
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <BarbershopMap barbershops={shops} height="520px" />
        </div>
      </div>
    </div>
  );
}
