import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, Scissors, Store, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getAdminStats } from "@/server/services/adminService";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await requireRole(["SYSTEM_ADMIN"], "/login");
  const stats = await getAdminStats(user);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-semibold">Administración del sistema</h1>
        <p className="text-stone-500">Panel general de BarberGo.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat icon={<Users className="h-5 w-5" />} label="Usuarios" value={stats.users} />
        <Stat icon={<Store className="h-5 w-5" />} label="Barberías activas" value={stats.barbershops} />
        <Stat icon={<CalendarDays className="h-5 w-5" />} label="Citas" value={stats.appointments} />
        <Stat icon={<Scissors className="h-5 w-5" />} label="Pagos confirmados" value={stats.paidPayments} />
        <Stat icon={<CalendarDays className="h-5 w-5" />} label="Próximas citas" value={stats.upcomingAppointments} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <LinkCard href="/dashboard/admin/users" title="Usuarios" text="Buscar, cambiar roles y activar o desactivar cuentas." />
        <LinkCard href="/dashboard/admin/barbershops" title="Barberías" text="Revisar negocios registrados y su estado." />
        <LinkCard href="/dashboard/admin/appointments" title="Citas" text="Monitorear reservas y estados de pago." />
      </div>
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
