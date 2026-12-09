import Link from "next/link";
import { ArrowRight, CalendarCheck, MapPin, ShieldCheck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ShopCard } from "@/components/barbershops/shop-card";
import { listBarbershops } from "@/server/services/barbershopService";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const shops = await listBarbershops({}).catch(() => []);
  const featured = shops.slice(0, 6);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <section className="py-16">
        <div className="max-w-3xl space-y-6">
          <Badge>Peluquería de barrio, agenda digital</Badge>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
            Reserva tu corte en la barbería correcta, sin llamadas ni esperas.
          </h1>
          <p className="max-w-2xl text-lg text-stone-600 dark:text-stone-300">
            BarberGo conecta clientes con barberías locales: descubre negocios cercanos, compara servicios y precios, elige barbero y confirma tu cita con pago en línea.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/barbershops"><Button size="lg">Buscar barberías <ArrowRight className="h-4 w-4" /></Button></Link>
            <Link href="/register"><Button size="lg" variant="outline">Crear cuenta gratis</Button></Link>
          </div>
          <div className="flex flex-wrap gap-4 pt-4 text-sm text-stone-500">
            <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-amber-600" /> Búsqueda por ubicación</span>
            <span className="flex items-center gap-2"><CalendarCheck className="h-4 w-4 text-amber-600" /> Agenda en tiempo real</span>
            <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-amber-600" /> Pago seguro con Stripe</span>
          </div>
        </div>
      </section>

      <section className="grid gap-4 py-10 md:grid-cols-3">
        <Feature icon={<MapPin className="h-5 w-5" />} title="Descubre cercanos" text="Busca por ciudad, servicio o ubicación para encontrar barberías disponibles." />
        <Feature icon={<CalendarCheck className="h-5 w-5" />} title="Reserva en minutos" text="Elige servicio, barbero, fecha y horario disponible sin conflictos." />
        <Feature icon={<ShieldCheck className="h-5 w-5" />} title="Pago seguro" text="Stripe en modo prueba valida el pago antes de confirmar la cita." />
      </section>

      <section className="py-12">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Barberías destacadas</h2>
            <p className="text-stone-500">Negocios reales registrados en BarberGo.</p>
          </div>
          <Link href="/barbershops" className="text-sm font-medium text-amber-700 hover:underline">Ver todas</Link>
        </div>
        {featured.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {featured.map((shop) => <ShopCard key={shop.id} shop={shop} />)}
          </div>
        ) : (
          <Card className="p-8 text-center text-stone-500">Aún no hay barberías registradas. Sé la primera en <Link href="/dashboard/barbershop" className="text-amber-700 hover:underline">registrar tu negocio</Link>.</Card>
        )}
      </section>
    </div>
  );
}

function Feature({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <Card className="p-5">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">{icon}</div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-stone-500">{text}</p>
    </Card>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800 dark:bg-amber-950/50 dark:text-amber-200"><Star className="h-4 w-4" /> {children}</span>;
}
