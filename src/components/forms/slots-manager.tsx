"use client";

import { useCallback, useEffect, useState } from "react";
import { Ban, CalendarPlus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatDate, formatTime } from "@/lib/utils";

type Option = { id: string; name: string; durationMinutes?: number };
type Slot = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  barber: { name: string };
  service: { name: string };
};

export function SlotsManager({
  barbershopId,
  services,
  barbers,
}: {
  barbershopId: string;
  services: Option[];
  barbers: Option[];
}) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [barberId, setBarberId] = useState(barbers[0]?.id ?? "");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [interval, setInterval] = useState(30);
  const [statusFilter, setStatusFilter] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadSlots = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    const response = await fetch(`/api/barbershops/${barbershopId}/slots?${params.toString()}`);
    const data = await response.json();
    if (response.ok) setSlots(data.slots ?? []);
  }, [barbershopId, statusFilter]);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    fetch(`/api/barbershops/${barbershopId}/slots?${params.toString()}`)
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) setSlots(data.slots ?? []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [barbershopId, statusFilter]);

  async function generate() {
    setLoading(true);
    setError("");
    setMessage("");
    const response = await fetch(`/api/barbershops/${barbershopId}/slots`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ serviceId, barberId, startDate, endDate, intervalMinutes: interval }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "No se pudieron generar los horarios.");
      return;
    }
    setMessage(`Se generaron ${data.created} bloques de horario.`);
    await loadSlots();
  }

  async function setStatus(slotId: string, status: "AVAILABLE" | "BLOCKED") {
    const response = await fetch(`/api/barbershops/${barbershopId}/slots`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId, status }),
    });
    if (!response.ok) {
      const data = await response.json();
      setError(data.error ?? "No se pudo actualizar el horario.");
      return;
    }
    await loadSlots();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <div className="space-y-4 rounded-3xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <h2 className="font-semibold">Generar horarios</h2>
        <div>
          <label className="mb-2 block text-sm font-medium">Servicio</label>
          <Select value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
            {services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
          </Select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Barbero</label>
          <Select value={barberId} onChange={(event) => setBarberId(event.target.value)}>
            {barbers.map((barber) => <option key={barber.id} value={barber.id}>{barber.name}</option>)}
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-2 block text-sm font-medium">Desde</label>
            <Input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Hasta</label>
            <Input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
          </div>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Intervalo (min)</label>
          <Select value={interval} onChange={(event) => setInterval(Number(event.target.value))}>
            <option value={15}>15</option>
            <option value={30}>30</option>
            <option value={60}>60</option>
          </Select>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-green-700 dark:text-green-300">{message}</p>}
        <Button onClick={generate} disabled={loading || !serviceId || !barberId} className="w-full">
          <CalendarPlus className="h-4 w-4" /> {loading ? "Generando..." : "Generar horarios"}
        </Button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold">Horarios disponibles</h2>
          <div className="flex gap-2">
            <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-40">
              <option value="">Todos</option>
              <option value="AVAILABLE">Disponibles</option>
              <option value="RESERVED">Reservados</option>
              <option value="BOOKED">Confirmados</option>
              <option value="BLOCKED">Bloqueados</option>
            </Select>
            <Button variant="outline" size="sm" onClick={loadSlots}><RefreshCw className="h-4 w-4" /></Button>
          </div>
        </div>
        <div className="space-y-2">
          {slots.map((slot) => (
            <div key={slot.id} className="flex flex-col justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center dark:border-stone-800 dark:bg-stone-900">
              <div>
                <p className="font-medium">{formatDate(slot.date)} • {formatTime(slot.startTime)} - {formatTime(slot.endTime)}</p>
                <p className="text-sm text-stone-500">{slot.service.name} con {slot.barber.name}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700 dark:bg-stone-800 dark:text-stone-200">{slot.status}</span>
                {slot.status === "AVAILABLE" && (
                  <Button variant="outline" size="sm" onClick={() => setStatus(slot.id, "BLOCKED")}><Ban className="h-4 w-4" /> Bloquear</Button>
                )}
                {slot.status === "BLOCKED" && (
                  <Button variant="secondary" size="sm" onClick={() => setStatus(slot.id, "AVAILABLE")}>Desbloquear</Button>
                )}
              </div>
            </div>
          ))}
          {slots.length === 0 && <p className="text-sm text-stone-500">No hay horarios para mostrar.</p>}
        </div>
      </div>
    </div>
  );
}
