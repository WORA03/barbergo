"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type BarbershopInitial = {
  id?: string;
  name?: string;
  slug?: string;
  description?: string | null;
  address?: string;
  city?: string;
  latitude?: number | null;
  longitude?: number | null;
  phone?: string | null;
  email?: string | null;
  logoUrl?: string | null;
  coverImageUrl?: string | null;
};

export function BarbershopForm({ initial }: { initial?: BarbershopInitial }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isEdit = Boolean(initial?.id);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    const payload = {
      name: formData.get("name"),
      slug: formData.get("slug") || undefined,
      description: formData.get("description") || undefined,
      address: formData.get("address"),
      city: formData.get("city"),
      latitude: formData.get("latitude") ? Number(formData.get("latitude")) : undefined,
      longitude: formData.get("longitude") ? Number(formData.get("longitude")) : undefined,
      phone: formData.get("phone") || undefined,
      email: formData.get("email") || undefined,
      logoUrl: formData.get("logoUrl") || undefined,
      coverImageUrl: formData.get("coverImageUrl") || undefined,
    };

    const response = await fetch(isEdit ? `/api/barbershops/${initial?.id}` : "/api/barbershops", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "No se pudo guardar la barbería.");
      return;
    }
    router.push("/dashboard/barbershop");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 md:col-span-2 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
      <div>
        <label className="mb-2 block text-sm font-medium">Nombre del negocio</label>
        <Input name="name" defaultValue={initial?.name} required />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Slug (opcional)</label>
        <Input name="slug" defaultValue={initial?.slug} placeholder="mi-barberia" />
      </div>
      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-medium">Descripción</label>
        <Textarea name="description" defaultValue={initial?.description ?? ""} rows={3} />
      </div>
      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-medium">Dirección</label>
        <Input name="address" defaultValue={initial?.address} required />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Ciudad</label>
        <Input name="city" defaultValue={initial?.city} required />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Teléfono</label>
        <Input name="phone" defaultValue={initial?.phone ?? ""} type="tel" />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Correo de contacto</label>
        <Input name="email" defaultValue={initial?.email ?? ""} type="email" />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Latitud</label>
        <Input name="latitude" defaultValue={initial?.latitude ?? ""} type="number" step="any" />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Longitud</label>
        <Input name="longitude" defaultValue={initial?.longitude ?? ""} type="number" step="any" />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">URL del logo</label>
        <Input name="logoUrl" defaultValue={initial?.logoUrl ?? ""} type="url" />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">URL de portada</label>
        <Input name="coverImageUrl" defaultValue={initial?.coverImageUrl ?? ""} type="url" />
      </div>
      <div className="md:col-span-2">
        <Button disabled={loading}>{loading ? "Guardando..." : isEdit ? "Actualizar barbería" : "Registrar barbería"}</Button>
      </div>
    </form>
  );
}
