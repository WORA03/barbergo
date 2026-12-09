"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice } from "@/lib/utils";

type ServiceItem = {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  price: number;
  isActive: boolean;
};

export function ServicesManager({ barbershopId, services: initialServices }: { barbershopId: string; services: ServiceItem[] }) {
  const router = useRouter();
  const [services, setServices] = useState(initialServices);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: formData.get("name"),
      description: formData.get("description") || undefined,
      durationMinutes: Number(formData.get("durationMinutes")),
      price: Number(formData.get("price")),
    };
    const url = editingId ? `/api/services/${editingId}` : `/api/barbershops/${barbershopId}/services`;
    const response = await fetch(url, {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "No se pudo guardar el servicio.");
      return;
    }
    setEditingId(null);
    form.reset();
    router.refresh();
  }

  function editService(service: ServiceItem) {
    setEditingId(service.id);
    const form = document.getElementById("service-form") as HTMLFormElement | null;
    if (!form) return;
    const nameInput = form.elements.namedItem("name") as HTMLInputElement | null;
    if (nameInput) nameInput.value = service.name;
    const descInput = form.elements.namedItem("description") as HTMLTextAreaElement | null;
    if (descInput) descInput.value = service.description ?? "";
    const durationInput = form.elements.namedItem("durationMinutes") as HTMLInputElement | null;
    if (durationInput) durationInput.value = String(service.durationMinutes);
    const priceInput = form.elements.namedItem("price") as HTMLInputElement | null;
    if (priceInput) priceInput.value = String(service.price);
  }

  async function removeService(id: string) {
    if (!confirm("¿Eliminar este servicio? Dejará de estar disponible para nuevas citas.")) return;
    const response = await fetch(`/api/services/${id}`, { method: "DELETE" });
    if (!response.ok) {
      const data = await response.json();
      setError(data.error ?? "No se pudo eliminar el servicio.");
      return;
    }
    setServices((items) => items.filter((item) => item.id !== id));
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
        {services.map((service) => (
          <div key={service.id} className="flex items-center justify-between rounded-3xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
            <div>
              <p className="font-medium">{service.name}</p>
              <p className="text-sm text-stone-500">{service.durationMinutes} min • {formatPrice(service.price)}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => editService(service)}><Pencil className="h-4 w-4" /></Button>
              <Button variant="danger" size="sm" onClick={() => removeService(service.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
        {services.length === 0 && <p className="text-sm text-stone-500">No hay servicios registrados.</p>}
      </div>

      <form id="service-form" onSubmit={onSubmit} className="space-y-4 rounded-3xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <h2 className="font-semibold">{editingId ? "Editar servicio" : "Nuevo servicio"}</h2>
        <div>
          <label className="mb-2 block text-sm font-medium">Nombre</label>
          <Input name="name" required />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Descripción</label>
          <Textarea name="description" rows={2} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-2 block text-sm font-medium">Duración (min)</label>
            <Input name="durationMinutes" type="number" min={5} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Precio</label>
            <Input name="price" type="number" min={0} step="0.01" required />
          </div>
        </div>
        <div className="flex gap-2">
          <Button disabled={loading}>{loading ? "Guardando..." : editingId ? "Actualizar" : "Agregar"}</Button>
          {editingId && <Button type="button" variant="outline" onClick={() => setEditingId(null)}>Cancelar</Button>}
        </div>
      </form>
    </div>
  );
}
