import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { requireRole } from "@/lib/auth";
import { listAdminAppointments } from "@/server/services/adminService";
import { formatDate, formatPrice, formatTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ status?: string; date?: string }>;

export default async function AdminAppointmentsPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireRole(["SYSTEM_ADMIN"], "/login");
  const params = await searchParams;
  const appointments = await listAdminAppointments(user, { status: params.status, date: params.date });

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-semibold">Citas del sistema</h1>
        <p className="text-stone-500">Monitorea reservas y estados de pago.</p>
      </div>

      <form className="grid gap-3 sm:grid-cols-[180px_220px_auto]" action="/dashboard/admin/appointments" method="get">
        <Input name="date" type="date" defaultValue={params.date ?? ""} />
        <Select name="status" defaultValue={params.status ?? ""}>
          <option value="">Todos los estados</option>
          <option value="PENDING_PAYMENT">Pendiente de pago</option>
          <option value="CONFIRMED">Confirmada</option>
          <option value="COMPLETED">Completada</option>
          <option value="CANCELLED">Cancelada</option>
          <option value="NO_SHOW">No asistió</option>
        </Select>
        <Button type="submit">Filtrar</Button>
      </form>

      <div className="overflow-hidden rounded-3xl border border-stone-200 dark:border-stone-800">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-left dark:bg-stone-900">
            <tr>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Barbería</th>
              <th className="px-4 py-3">Servicio</th>
              <th className="px-4 py-3">Fecha / hora</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Pago</th>
              <th className="px-4 py-3">Estado</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appointment) => (
              <tr key={appointment.id} className="border-t border-stone-200 dark:border-stone-800">
                <td className="px-4 py-3">
                  <p className="font-medium">{appointment.customer.name}</p>
                  <p className="text-stone-500">{appointment.customer.email}</p>
                </td>
                <td className="px-4 py-3">{appointment.barbershop.name}</td>
                <td className="px-4 py-3">{appointment.service.name} con {appointment.barber.name}</td>
                <td className="px-4 py-3">{formatDate(appointment.date)} • {formatTime(appointment.startTime)}</td>
                <td className="px-4 py-3">{formatPrice(Number(appointment.total))}</td>
                <td className="px-4 py-3">{appointment.payment ? appointment.payment.status : "—"}</td>
                <td className="px-4 py-3"><Badge className="bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200">{appointment.status.replaceAll("_", " ")}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
        {appointments.length === 0 && <p className="px-4 py-8 text-center text-sm text-stone-500">No hay citas para los filtros seleccionados.</p>}
      </div>
    </div>
  );
}
