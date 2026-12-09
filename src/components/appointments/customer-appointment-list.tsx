import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CancelAppointmentButton } from "@/components/appointments/cancel-appointment-button";
import { formatDate, formatPrice, formatTime } from "@/lib/utils";

type AppointmentItem = {
  id: string;
  status: string;
  date: Date;
  startTime: string;
  endTime: string;
  total: number | string;
  barbershop: { name: string; slug: string };
  service: { name: string };
  barber: { name: string };
  payment?: { status: string } | null;
};

const STATUS_STYLES: Record<string, string> = {
  PENDING_PAYMENT: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200",
  CONFIRMED: "bg-green-100 text-green-800 dark:bg-green-950/50 dark:text-green-200",
  CANCELLED: "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-200",
  COMPLETED: "bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-200",
  NO_SHOW: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-200",
};

function canCancel(appointment: AppointmentItem) {
  if (appointment.status === "PENDING_PAYMENT") return true;
  if (appointment.status !== "CONFIRMED") return false;
  const startsAt = new Date(`${appointment.date.toISOString().slice(0, 10)}T${appointment.startTime}:00`);
  return startsAt.getTime() > Date.now() + 24 * 60 * 60 * 1000;
}

export function CustomerAppointmentList({ appointments }: { appointments: AppointmentItem[] }) {
  if (appointments.length === 0) {
    return <Card className="p-8 text-center text-stone-500">No hay citas para mostrar.</Card>;
  }

  return (
    <div className="space-y-3">
      {appointments.map((appointment) => (
        <Card key={appointment.id} className="p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold">{appointment.barbershop.name}</h3>
                <Badge className={STATUS_STYLES[appointment.status] ?? "bg-stone-100 text-stone-700"}>{appointment.status.replaceAll("_", " ")}</Badge>
              </div>
              <p className="text-sm text-stone-500">{formatDate(appointment.date)} • {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}</p>
              <p className="text-sm text-stone-600 dark:text-stone-300">{appointment.service.name} con {appointment.barber.name}</p>
              <p className="text-sm text-stone-500">Total: {formatPrice(Number(appointment.total))} • Pago: {appointment.payment?.status ?? "PENDING"}</p>
            </div>
            <div className="flex flex-col gap-2 sm:items-end">
              {appointment.status === "PENDING_PAYMENT" && (
                <Link href={`/payment/${appointment.id}`} className="rounded-full bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500">Completar pago</Link>
              )}
              <Link href={`/barbershops/${appointment.barbershop.slug}`} className="text-sm text-amber-700 hover:underline">Ver barbería</Link>
              <CancelAppointmentButton appointmentId={appointment.id} canCancel={canCancel(appointment)} />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
