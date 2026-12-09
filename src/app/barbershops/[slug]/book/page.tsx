import { notFound, redirect } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { BookingForm } from "@/components/forms/booking-form";
import { requireUser } from "@/lib/auth";
import { getBarbershopBySlug } from "@/server/services/barbershopService";

export const dynamic = "force-dynamic";

export default async function BookingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requireUser(`/login?next=/barbershops/${slug}/book`);
  void user;
  const shop = await getBarbershopBySlug(slug);
  if (!shop) notFound();

  const services = shop.services ?? [];
  const barbers = shop.barbers ?? [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold">Reservar en {shop.name}</h1>
        <p className="text-stone-500">Selecciona servicio, barbero, fecha y horario disponible.</p>
      </div>
      <Card className="p-6">
        {services.length === 0 || barbers.length === 0 ? (
          <Alert>Esta barbería aún no tiene servicios o barberos disponibles para reservar.</Alert>
        ) : (
          <BookingForm
            barbershopId={shop.id}
            barbershopSlug={shop.slug}
            services={services.map((service) => ({ id: service.id, name: service.name, durationMinutes: service.durationMinutes, price: service.price }))}
            barbers={barbers.map((barber) => ({ id: barber.id, name: barber.name }))}
          />
        )}
      </Card>
    </div>
  );
}
