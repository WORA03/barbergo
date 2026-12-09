import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, Clock3, Wallet } from "lucide-react";
import { Card } from "@/components/ui/card";
import { CustomerAppointmentList } from "@/components/appointments/customer-appointment-list";
import { requireUser } from "@/lib/auth";
import { listCustomerAppointments } from "@/server/services/appointmentService";

export const dynamic = "force-dynamic";

function startOf(appointment: { date: Date; startTime: string }) {
  return new Date(`${appointment.date.toISOString().slice(0, 10)}T${appointment.startTime}:00`).getTime();
}

function currentTimeMs() {
  return Date.now();
}

export default async function CustomerDashboardPage() {
  const user = await requireUser("/login");
  if (user.role === "SYSTEM_ADMIN") redirect("/dashboard/admin");
  const appointments = await listCustomerAppointments(user.id);
  const now = currentTimeMs();
  const upcoming = appointments
    .filter((appointment) => (appointment.status === "CONFIRMED" || appointment.status === "PENDING_PAYMENT") && startOf(appointment) >= now)
    .sort((a, b) => startOf(a) - startOf(b));
  const pendingPayment = appointments.filter((appointment) => appointment.status === "PENDING_PAYMENT").length;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-semibold">Hola, {user.name}</h1>
          <p className="text-stone-500">Gestiona tus próximas citas y revisa tu historial.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/barbershops" className="rounded-full bg-amber-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-500">Buscar barbería</Link>
          <Link href="/dashboard/profile" className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-medium hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800">Mi perfil</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={<CalendarDays className="h-5 w-5" />} label="Próximas citas" value={upcoming.length} />
        <Stat icon={<Clock3 className="h-5 w-5" />} label="Pendientes de pago" value={pendingPayment} />
        <Stat icon={<Wallet className="h-5 w-5" />} label="Historial" value={appointments.length - upcoming.length} />
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Próximas citas</h2>
          <Link href="/dashboard/customer/history" className="text-sm text-amber-700 hover:underline">Ver historial</Link>
        </div>
        <CustomerAppointmentList appointments={upcoming} />
      </section>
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
