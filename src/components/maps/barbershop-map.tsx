"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { GoogleMap, InfoWindow, LoadScript, Marker } from "@react-google-maps/api";
import { Alert } from "@/components/ui/alert";

export type MapBarbershop = {
  id: string;
  name: string;
  slug: string;
  address: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
};

const DEFAULT_CENTER = { lat: 18.4861, lng: -69.9312 };

export function BarbershopMap({
  barbershops,
  center,
  zoom = 13,
  height = "420px",
}: {
  barbershops: MapBarbershop[];
  center?: { lat: number; lng: number };
  zoom?: number;
  height?: string;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const [selected, setSelected] = useState<MapBarbershop | null>(null);
  const markers = useMemo(
    () => barbershops.filter((shop) => shop.latitude !== null && shop.longitude !== null),
    [barbershops],
  );

  if (!apiKey) {
    return (
      <Alert>
        Google Maps no está configurado. Agrega <code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> en <code>.env.local</code> para mostrar el mapa interactivo.
      </Alert>
    );
  }

  if (markers.length === 0) {
    return <Alert>No hay barberías con coordenadas disponibles para mostrar en el mapa.</Alert>;
  }

  const mapCenter = center ?? {
    lat: markers[0].latitude ?? DEFAULT_CENTER.lat,
    lng: markers[0].longitude ?? DEFAULT_CENTER.lng,
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-stone-200 dark:border-stone-800" style={{ height }}>
      <LoadScript googleMapsApiKey={apiKey} libraries={["places"]}>
        <GoogleMap
          mapContainerStyle={{ width: "100%", height: "100%" }}
          center={mapCenter}
          zoom={zoom}
          options={{ disableDefaultUI: false, zoomControl: true }}
        >
          {markers.map((shop) => (
            <Marker
              key={shop.id}
              position={{ lat: shop.latitude as number, lng: shop.longitude as number }}
              onClick={() => setSelected(shop)}
            />
          ))}
          {selected && (
            <InfoWindow
              position={{ lat: selected.latitude as number, lng: selected.longitude as number }}
              onCloseClick={() => setSelected(null)}
            >
              <div className="max-w-56 space-y-2 p-1">
                <p className="font-semibold text-stone-900">{selected.name}</p>
                <p className="text-sm text-stone-600">{selected.address}, {selected.city}</p>
                <Link href={`/barbershops/${selected.slug}`} className="text-sm font-medium text-amber-700 hover:underline">
                  Ver barbería
                </Link>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </LoadScript>
    </div>
  );
}
