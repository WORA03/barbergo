import Link from "next/link";
import { redirect } from "next/navigation";
import { CustomerAppointmentList } from "@/components/appointments/customer-appointment-list";
import { requireUser } from "@/lib/auth";
import { listCustomerAppointments } from "@/server/services/appointmentService";

export const dynamic = "force-dynamic";

function currentTimeMs() {
  return Date.now();
}

export default async function AppointmentHistoryPage() {
  const user = await requireUser("/login");
  if (user.role === "SYSTEM_ADMIN") redirect("/dashboard/admin");
  const appointments = await listCustomerAppointments(user.id);
  const now = currentTimeMs();
  const history = appointments.filter((appointment) => {
    const start = new Date(`${appointment.date.toISOString().slice(0, 10)}T${appointment.startTime}:00`).getTime();
    return !( (appointment.status === "CONFIRMED" || appointment.status === "PENDING_PAYMENT") && start >= now );
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-semibold">Historial de citas</h1>
        <p className="text-stone-500">Citas pasadas, completadas o canceladas.</p>
      </div>
      <Link href="/dashboard/customer" className="text-sm text-amber-700 hover:underline">← Volver al dashboard</Link>
      <CustomerAppointmentList appointments={history} />
    </div>
  );
}
