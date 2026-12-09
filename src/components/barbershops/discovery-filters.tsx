"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

type ServiceOption = { id: string; name: string };
type Filters = { q: string; city: string; serviceId: string; lat: string; lng: string };

export function DiscoveryFilters({ services, current }: { services: ServiceOption[]; current: Filters }) {
  const router = useRouter();
  const [values, setValues] = useState<Filters>(current);
  const [locating, setLocating] = useState(false);

  function navigate(next: Filters) {
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (next.city) params.set("city", next.city);
    if (next.serviceId) params.set("serviceId", next.serviceId);
    if (next.lat && next.lng) {
      params.set("lat", next.lat);
      params.set("lng", next.lng);
      params.set("radiusKm", "10");
    }
    router.push(`/barbershops?${params.toString()}`);
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(values);
  }

  function useMyLocation() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const next = { ...values, lat: String(position.coords.latitude), lng: String(position.coords.longitude) };
        setValues(next);
        navigate(next);
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 8000 },
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3 rounded-3xl border border-stone-200 bg-white p-4 md:grid-cols-[1fr_1fr_1fr_auto] dark:border-stone-800 dark:bg-stone-900">
      <Input placeholder="Nombre o descripción" value={values.q} onChange={(event) => setValues({ ...values, q: event.target.value })} />
      <Input placeholder="Ciudad" value={values.city} onChange={(event) => setValues({ ...values, city: event.target.value })} />
      <Select value={values.serviceId} onChange={(event) => setValues({ ...values, serviceId: event.target.value })}>
        <option value="">Todos los servicios</option>
        {services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
      </Select>
      <div className="flex gap-2">
        <Button type="submit"><Search className="h-4 w-4" /> Buscar</Button>
        <Button type="button" variant="outline" onClick={useMyLocation} disabled={locating}>
          <MapPin className="h-4 w-4" /> {locating ? "Ubicando..." : "Cerca de mí"}
        </Button>
      </div>
    </form>
  );
}
