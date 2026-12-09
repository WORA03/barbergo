"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type AdminBarbershop = {
  id: string;
  name: string;
  slug: string;
  city: string;
  isActive: boolean;
  owner: { name: string; email: string };
  _count: { services: number; barbers: number; appointments: number };
};

export function AdminBarbershopsTable({ barbershops: initialShops }: { barbershops: AdminBarbershop[] }) {
  const [shops, setShops] = useState(initialShops);
  const [error, setError] = useState("");

  async function toggle(shop: AdminBarbershop) {
    setError("");
    const response = await fetch(`/api/admin/barbershops/${shop.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !shop.isActive }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "No se pudo actualizar la barbería.");
      return;
    }
    setShops((current) => current.map((item) => (item.id === shop.id ? { ...item, isActive: data.barbershop.isActive } : item)));
  }

  return (
    <div className="space-y-3">
      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
      <div className="grid gap-3">
        {shops.map((shop) => (
          <div key={shop.id} className="flex flex-col justify-between gap-3 rounded-3xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center dark:border-stone-800 dark:bg-stone-900">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">{shop.name}</p>
                <Badge className={shop.isActive ? "bg-green-100 text-green-800 dark:bg-green-950/50 dark:text-green-200" : "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-200"}>{shop.isActive ? "Activa" : "Inactiva"}</Badge>
              </div>
              <p className="text-sm text-stone-500">{shop.city} • {shop.owner.name} ({shop.owner.email})</p>
              <p className="text-sm text-stone-500">{shop._count.services} servicios • {shop._count.barbers} barberos • {shop._count.appointments} citas</p>
            </div>
            <div className="flex gap-2">
              <Link href={`/barbershops/${shop.slug}`} className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800">Ver pública</Link>
              <Button variant={shop.isActive ? "danger" : "secondary"} size="sm" onClick={() => toggle(shop)}>{shop.isActive ? "Desactivar" : "Activar"}</Button>
            </div>
          </div>
        ))}
        {shops.length === 0 && <p className="text-sm text-stone-500">No hay barberías registradas.</p>}
      </div>
    </div>
  );
}
