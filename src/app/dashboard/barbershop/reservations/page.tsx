import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { listBarbershopAppointments } from "@/server/services/appointmentService";
import { requireCurrentBarbershop } from "@/server/services/shopContext";
import { formatDate, formatPrice, formatTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ReservationsPage() {
  const user = await requireUser("/login");
  const shop = await requireCurrentBarbershop(user);
  if (!shop) redirect("/dashboard/barbershop");
  const appointments = await listBarbershopAppointments(shop.id, user, {});

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-semibold">Reservas</h1>
        <p className="text-stone-500">Citas registradas en {shop.name}.</p>
      </div>
      <div className="space-y-3">
        {appointments.map((appointment) => (
          <Card key={appointment.id} className="p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="font-medium">{appointment.customer.name} • {appointment.customer.email}</p>
                <p className="text-sm text-stone-500">{formatDate(appointment.date)} • {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}</p>
                <p className="text-sm text-stone-600 dark:text-stone-300">{appointment.service.name} con {appointment.barber.name}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-stone-500">{formatPrice(Number(appointment.total))}</span>
                <Badge className="bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200">{appointment.status.replaceAll("_", " ")}</Badge>
              </div>
            </div>
          </Card>
        ))}
        {appointments.length === 0 && <Card className="p-8 text-center text-stone-500">No hay reservas registradas.</Card>}
      </div>
    </div>
  );
}
