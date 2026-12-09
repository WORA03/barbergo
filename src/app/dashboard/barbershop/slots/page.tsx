import { redirect } from "next/navigation";
import { SlotsManager } from "@/components/forms/slots-manager";
import { requireUser } from "@/lib/auth";
import { requireCurrentBarbershop } from "@/server/services/shopContext";

export const dynamic = "force-dynamic";

export default async function SlotsPage() {
  const user = await requireUser("/login");
  const shop = await requireCurrentBarbershop(user);
  if (!shop) redirect("/dashboard/barbershop");

  const services = (shop.services ?? []).filter((service) => service.isActive).map((service) => ({
    id: service.id,
    name: service.name,
    durationMinutes: service.durationMinutes,
  }));
  const barbers = (shop.barbers ?? []).filter((barber) => barber.isActive).map((barber) => ({ id: barber.id, name: barber.name }));

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-semibold">Horarios reservables</h1>
        <p className="text-stone-500">Genera slots por servicio y barbero, y bloquea los que no estén disponibles.</p>
      </div>
      {services.length === 0 || barbers.length === 0 ? (
        <p className="text-stone-500">Primero registra al menos un servicio y un barbero.</p>
      ) : (
        <SlotsManager barbershopId={shop.id} services={services} barbers={barbers} />
      )}
    </div>
  );
}
