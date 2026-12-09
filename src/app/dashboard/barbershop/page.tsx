import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, Clock3, Scissors, Store, Users } from "lucide-react";
import { BarbershopForm } from "@/components/forms/barbershop-form";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getCurrentBarbershop } from "@/server/services/shopContext";

export const dynamic = "force-dynamic";

export default async function BarbershopDashboardPage() {
  const user = await requireUser("/login");
  if (user.role === "SYSTEM_ADMIN") redirect("/dashboard/admin");
  if (user.role !== "BARBER_SHOP_ADMIN") redirect("/dashboard/customer");

  const shop = await getCurrentBarbershop(user);

  if (!shop) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <div>
          <h1 className="text-3xl font-semibold">Registra tu barbería</h1>
          <p className="text-stone-500">Crea el perfil de tu negocio para empezar a recibir reservas.</p>
        </div>
        <Card className="p-6"><BarbershopForm /></Card>
      </div>
    );
  }

  const [appointmentCount, upcomingCount] = await Promise.all([
    db.appointment.count({ where: { barbershopId: shop.id } }),
    db.appointment.count({ where: { barbershopId: shop.id, status: "CONFIRMED", date: { gte: new Date(new Date().toISOString().slice(0, 10)) } } }),
  ]);
  const activeServices = shop.services?.filter((service) => service.isActive).length ?? 0;
  const activeBarbers = shop.barbers?.filter((barber) => barber.isActive).length ?? 0;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-semibold">{shop.name}</h1>
          <p className="text-stone-500">{shop.address}, {shop.city} • <a href={`/barbershops/${shop.slug}`} className="text-amber-700 hover:underline">Ver perfil público</a></p>
        </div>
        <Link href="/dashboard/barbershop/reservations" className="rounded-full bg-amber-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-500">Ver reservas</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<Store className="h-5 w-5" />} label="Servicios activos" value={activeServices} />
        <Stat icon={<Users className="h-5 w-5" />} label="Barberos activos" value={activeBarbers} />
        <Stat icon={<CalendarDays className="h-5 w-5" />} label="Citas totales" value={appointmentCount} />
        <Stat icon={<Clock3 className="h-5 w-5" />} label="Próximas confirmadas" value={upcomingCount} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <LinkCard href="/dashboard/barbershop/services" title="Servicios" text="Crea, edita precios y duración." />
        <LinkCard href="/dashboard/barbershop/hours" title="Horarios" text="Configura apertura y cierre semanal." />
        <LinkCard href="/dashboard/barbershop/slots" title="Slots" text="Genera y bloquea horarios." />
        <LinkCard href="/dashboard/barbershop/reservations" title="Reservas" text="Revisa citas de clientes." />
      </div>

      <Card className="p-6">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold"><Scissors className="h-5 w-5" /> Editar información del negocio</h2>
        <BarbershopForm initial={{
          id: shop.id,
          name: shop.name,
          slug: shop.slug,
          description: shop.description,
          address: shop.address,
          city: shop.city,
          latitude: shop.latitude,
          longitude: shop.longitude,
          phone: shop.phone,
          email: shop.email,
          logoUrl: shop.logoUrl,
          coverImageUrl: shop.coverImageUrl,
        }} />
      </Card>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <Card className="p-5">
      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">{icon}</div>
      <p className="text-2xl font-semibold">{value}</p>
      <p className="text-sm text-stone-500">{label}</p>
    </Card>
  );
}

function LinkCard({ href, title, text }: { href: string; title: string; text: string }) {
  return (
    <Link href={href} className="rounded-3xl border border-stone-200 bg-white p-5 transition hover:border-amber-500 hover:shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-stone-500">{text}</p>
    </Link>
  );
}
