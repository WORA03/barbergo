import { requireUser } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { PaymentActions } from "@/components/appointments/payment-actions";
import { canCancelAppointment, getAppointmentForUser } from "@/server/services/appointmentService";
import { paymentProviderStatus } from "@/server/services/paymentService";
import { formatDate, formatTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PaymentPage({
  params,
  searchParams,
}: {
  params: Promise<{ appointmentId: string }>;
  searchParams: Promise<{ session_id?: string; canceled?: string }>;
}) {
  const { appointmentId } = await params;
  const { session_id, canceled } = await searchParams;
  const user = await requireUser(`/login?next=/payment/${appointmentId}`);
  const appointment = await getAppointmentForUser(appointmentId, user);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold">Pago de cita</h1>
        <p className="text-stone-500">{appointment.barbershop.name} • {formatDate(appointment.date)} • {formatTime(appointment.startTime)}</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="p-6">
          <PaymentActions
            appointmentId={appointment.id}
            appointmentStatus={appointment.status}
            paymentStatus={appointment.payment?.status}
            amount={Number(appointment.payment?.amount ?? appointment.total)}
            canCancel={canCancelAppointment(appointment)}
            paymentConfigured={paymentProviderStatus().configured}
            sessionId={session_id}
            canceled={canceled === "true"}
          />
        </Card>
        <Card className="p-6 text-sm">
          <h2 className="mb-3 font-semibold">Detalle de la cita</h2>
          <dl className="space-y-2">
            <div className="flex justify-between"><dt className="text-stone-500">Servicio</dt><dd>{appointment.service.name}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Barbero</dt><dd>{appointment.barber.name}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Horario</dt><dd>{formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Estado</dt><dd>{appointment.status}</dd></div>
          </dl>
        </Card>
      </div>
    </div>
  );
}
