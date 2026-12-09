import { redirect } from "next/navigation";
import { ServicesManager } from "@/components/forms/services-manager";
import { requireUser } from "@/lib/auth";
import { requireCurrentBarbershop } from "@/server/services/shopContext";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const user = await requireUser("/login");
  const shop = await requireCurrentBarbershop(user);
  if (!shop) redirect("/dashboard/barbershop");

  const services = (shop.services ?? []).map((service) => ({
    id: service.id,
    name: service.name,
    description: service.description,
    durationMinutes: service.durationMinutes,
    price: Number(service.price),
    isActive: service.isActive,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-semibold">Servicios</h1>
        <p className="text-stone-500">Administra el catálogo de servicios de {shop.name}.</p>
      </div>
      <ServicesManager barbershopId={shop.id} services={services} />
    </div>
  );
}
