import { formatTime } from "@/lib/utils";
import type { SerializedBusinessHour } from "@/server/services/barbershopService";

const DAY_LABELS: Record<number, string> = {
  0: "Domingo",
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
};

export function BusinessHours({ hours }: { hours?: SerializedBusinessHour[] }) {
  const ordered = [...(hours ?? [])].sort((a, b) => {
    const order = [1, 2, 3, 4, 5, 6, 0];
    return order.indexOf(a.dayOfWeek) - order.indexOf(b.dayOfWeek);
  });

  return (
    <div className="space-y-2">
      {ordered.map((hour) => (
        <div key={hour.dayOfWeek} className="flex items-center justify-between rounded-2xl bg-stone-50 px-4 py-3 text-sm dark:bg-stone-900">
          <span className="font-medium">{DAY_LABELS[hour.dayOfWeek]}</span>
          <span className="text-stone-500">{hour.isClosed ? "Cerrado" : `${formatTime(hour.openTime)} - ${formatTime(hour.closeTime)}`}</span>
        </div>
      ))}
      {ordered.length === 0 && <p className="text-sm text-stone-500">Horarios no disponibles.</p>}
    </div>
  );
}
