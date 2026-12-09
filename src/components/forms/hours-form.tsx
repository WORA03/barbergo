"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const DAYS = [
  { value: 1, label: "Lunes" },
  { value: 2, label: "Martes" },
  { value: 3, label: "Miércoles" },
  { value: 4, label: "Jueves" },
  { value: 5, label: "Viernes" },
  { value: 6, label: "Sábado" },
  { value: 0, label: "Domingo" },
];

type Hour = { dayOfWeek: number; openTime: string; closeTime: string; isClosed: boolean };

export function HoursForm({ barbershopId, hours }: { barbershopId: string; hours: Hour[] }) {
  const router = useRouter();
  const [items, setItems] = useState<Hour[]>(() => {
    const byDay = new Map(hours.map((hour) => [hour.dayOfWeek, hour]));
    return DAYS.map((day) => byDay.get(day.value) ?? { dayOfWeek: day.value, openTime: "09:00", closeTime: "19:00", isClosed: day.value === 0 });
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(dayOfWeek: number, patch: Partial<Hour>) {
    setItems((current) => current.map((item) => (item.dayOfWeek === dayOfWeek ? { ...item, ...patch } : item)));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const ordered = [...items].sort((a, b) => a.dayOfWeek - b.dayOfWeek);
    const response = await fetch(`/api/barbershops/${barbershopId}/hours`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ordered),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "No se pudieron guardar los horarios.");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
      {DAYS.map((day) => {
        const item = items.find((hour) => hour.dayOfWeek === day.value)!;
        return (
          <div key={day.value} className="grid gap-3 rounded-3xl border border-stone-200 bg-white p-4 md:grid-cols-[140px_1fr_1fr_auto] md:items-center dark:border-stone-800 dark:bg-stone-900">
            <p className="font-medium">{day.label}</p>
            <Input type="time" value={item.openTime} disabled={item.isClosed} onChange={(event) => update(day.value, { openTime: event.target.value })} />
            <Input type="time" value={item.closeTime} disabled={item.isClosed} onChange={(event) => update(day.value, { closeTime: event.target.value })} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={item.isClosed} onChange={(event) => update(day.value, { isClosed: event.target.checked })} />
              Cerrado
            </label>
          </div>
        );
      })}
      <Button disabled={loading}>{loading ? "Guardando..." : "Guardar horarios"}</Button>
    </form>
  );
}
