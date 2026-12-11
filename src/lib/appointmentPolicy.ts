const CANCEL_WINDOW_MS = 24 * 60 * 60 * 1000;

export function canCancelAppointment(
  appointment: { status: string; date: Date | string; startTime: string },
  now = Date.now(),
) {
  if (appointment.status === "PENDING_PAYMENT") return true;
  if (appointment.status !== "CONFIRMED") return false;
  const dateKey = appointment.date instanceof Date
    ? appointment.date.toISOString().slice(0, 10)
    : String(appointment.date).slice(0, 10);
  const startsAt = new Date(`${dateKey}T${appointment.startTime}:00`).getTime();
  return startsAt > now + CANCEL_WINDOW_MS;
}
