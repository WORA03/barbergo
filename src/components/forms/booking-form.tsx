"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice, formatTime } from "@/lib/utils";

type ServiceOption = { id: string; name: string; durationMinutes: number; price: number };
type BarberOption = { id: string; name: string };
type Slot = { id: string; startTime: string; endTime: string; status: string };

export function BookingForm({
  barbershopId,
  barbershopSlug,
  services,
  barbers,
}: {
  barbershopId: string;
  barbershopSlug: string;
  services: ServiceOption[];
  barbers: BarberOption[];
}) {
  const router = useRouter();
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [barberId, setBarberId] = useState(barbers[0]?.id ?? "");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotId, setSlotId] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [loading, setLoading] = useState(false);

  const service = useMemo(() => services.find((item) => item.id === serviceId), [services, serviceId]);
  const barber = useMemo(() => barbers.find((item) => item.id === barberId), [barbers, barberId]);
  const minDate = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!serviceId || !barberId || !date) {
        if (!cancelled) {
          setSlots([]);
          setSlotId("");
        }
        return;
      }
      if (!cancelled) setLoadingSlots(true);
      setError("");
      const response = await fetch(`/api/barbershops/by-slug/${barbershopSlug}/availability?serviceId=${serviceId}&barberId=${barberId}&date=${date}`);
      const data = await response.json();
      if (!cancelled) {
        if (response.ok) setSlots(data.slots ?? []);
        else setError(data.error ?? "No se pudo cargar la disponibilidad.");
        setLoadingSlots(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [serviceId, barberId, date, barbershopSlug]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!slotId) {
      setError("Selecciona un horario disponible.");
      return;
    }
    setLoading(true);
    setError("");
    const slot = slots.find((item) => item.id === slotId);
    const createResponse = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        barbershopId,
        serviceId,
        barberId,
        date,
        startTime: slot?.startTime,
        notes: notes || undefined,
      }),
    });
    const createData = await createResponse.json();
    if (!createResponse.ok) {
      setLoading(false);
      setError(createData.error ?? "No se pudo crear la cita.");
      return;
    }

    const appointmentId = createData.appointment.id as string;
    const checkoutResponse = await fetch("/api/payments/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId }),
    });
    const checkoutData = await checkoutResponse.json();
    setLoading(false);
    if (checkoutResponse.ok && checkoutData.checkoutUrl) {
      window.location.href = checkoutData.checkoutUrl;
      return;
    }
    router.push(`/payment/${appointmentId}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium">Servicio</label>
          <Select value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
            {services.map((item) => (
              <option key={item.id} value={item.id}>{item.name} - {formatPrice(item.price)}</option>
            ))}
          </Select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Barbero</label>
          <Select value={barberId} onChange={(event) => setBarberId(event.target.value)}>
            {barbers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </Select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Fecha</label>
          <Input type="date" min={minDate} value={date} onChange={(event) => setDate(event.target.value)} required />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Horario</label>
          <Select value={slotId} onChange={(event) => setSlotId(event.target.value)} disabled={!date || loadingSlots || slots.length === 0}>
            <option value="">{loadingSlots ? "Cargando..." : slots.length ? "Selecciona un horario" : "Sin horarios"}</option>
            {slots.map((slot) => (
              <option key={slot.id} value={slot.id}>{formatTime(slot.startTime)} - {formatTime(slot.endTime)}</option>
            ))}
          </Select>
        </div>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Notas (opcional)</label>
        <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} placeholder="Preferencias o solicitudes especiales" />
      </div>
      <div className="rounded-3xl border border-stone-200 bg-stone-50 p-4 text-sm dark:border-stone-800 dark:bg-stone-900">
        <p><span className="font-medium">Resumen:</span> {service?.name ?? "Servicio"} con {barber?.name ?? "Barbero"}</p>
        {service && <p className="mt-1">Total: <span className="font-semibold">{formatPrice(service.price)}</span></p>}
      </div>
      <Button type="submit" disabled={loading || !slotId} className="w-full">
        <CalendarCheck className="h-4 w-4" /> {loading ? "Reservando..." : "Confirmar y pagar"}
      </Button>
    </form>
  );
}
