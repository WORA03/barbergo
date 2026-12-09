import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarCheck, Clock, Mail, MapPin, Phone, Scissors } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BarbershopMap } from "@/components/maps/barbershop-map";
import { BusinessHours } from "@/components/barbershops/business-hours";
import { getBarbershopBySlug } from "@/server/services/barbershopService";
import { formatPrice, getInitials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BarbershopDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const shop = await getBarbershopBySlug(slug);
  if (!shop) notFound();

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${shop.address}, ${shop.city}`)}`;
  const cover = shop.coverImageUrl ?? shop.images?.[0]?.url;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <section className="overflow-hidden rounded-3xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
        <div className="relative h-64 bg-stone-900 sm:h-80">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt={shop.name} className="h-full w-full object-cover opacity-80" />
          ) : (
            <div className="flex h-full items-center justify-center text-6xl font-semibold text-stone-500">{getInitials(shop.name)}</div>
          )}
        </div>
        <div className="grid gap-6 p-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-semibold">{shop.name}</h1>
                <p className="mt-1 flex items-center gap-1 text-stone-500"><MapPin className="h-4 w-4" /> {shop.address}, {shop.city}</p>
              </div>
              <Link href={`/barbershops/${shop.slug}/book`}><Button size="lg"><CalendarCheck className="h-4 w-4" /> Reservar cita</Button></Link>
            </div>
            {shop.description && <p className="text-stone-600 dark:text-stone-300">{shop.description}</p>}
            <div className="flex flex-wrap gap-4 text-sm text-stone-600 dark:text-stone-300">
              {shop.phone && <span className="flex items-center gap-1"><Phone className="h-4 w-4" /> {shop.phone}</span>}
              {shop.email && <span className="flex items-center gap-1"><Mail className="h-4 w-4" /> {shop.email}</span>}
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200">{shop.services?.length ?? 0} servicios</Badge>
              <Badge className="bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200">{shop.barbers?.length ?? 0} barberos</Badge>
              <a href={directionsUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-amber-700 hover:underline">Cómo llegar</a>
            </div>
          </div>
          <Card className="p-5">
            <h2 className="mb-3 flex items-center gap-2 font-semibold"><Clock className="h-4 w-4" /> Horarios</h2>
            <BusinessHours hours={shop.businessHours} />
          </Card>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="space-y-6">
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold"><Scissors className="h-5 w-5" /> Servicios</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {shop.services?.map((service) => (
                <Card key={service.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{service.name}</p>
                      {service.description && <p className="mt-1 text-sm text-stone-500">{service.description}</p>}
                      <p className="mt-2 text-sm text-stone-500">{service.durationMinutes} min</p>
                    </div>
                    <p className="font-semibold text-amber-700">{formatPrice(service.price)}</p>
                  </div>
                </Card>
              ))}
              {(!shop.services || shop.services.length === 0) && <p className="text-sm text-stone-500">Esta barbería aún no tiene servicios publicados.</p>}
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-xl font-semibold">Barberos</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {shop.barbers?.map((barber) => (
                <Card key={barber.id} className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-stone-900 text-sm font-semibold text-white dark:bg-stone-100 dark:text-stone-900">{getInitials(barber.name)}</div>
                    <div>
                      <p className="font-medium">{barber.name}</p>
                      {barber.bio && <p className="text-sm text-stone-500">{barber.bio}</p>}
                    </div>
                  </div>
                </Card>
              ))}
              {(!shop.barbers || shop.barbers.length === 0) && <p className="text-sm text-stone-500">No hay barberos activos registrados.</p>}
            </div>
          </section>
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <BarbershopMap barbershops={[shop]} center={shop.latitude !== null && shop.longitude !== null ? { lat: shop.latitude, lng: shop.longitude } : undefined} zoom={15} height="460px" />
        </div>
      </div>
    </div>
  );
}
