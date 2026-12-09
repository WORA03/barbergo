import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatPrice, formatTime, getInitials } from "@/lib/utils";
import type { SerializedBarbershop } from "@/server/services/barbershopService";

export function ShopCard({ shop }: { shop: SerializedBarbershop & { distance?: number | null } }) {
  const image = shop.coverImageUrl ?? shop.logoUrl ?? shop.images?.[0]?.url;
  const minPrice = shop.services?.length ? Math.min(...shop.services.map((service) => service.price)) : null;
  const today = new Date().getUTCDay();
  const todayHours = shop.businessHours?.find((hour) => hour.dayOfWeek === today && !hour.isClosed);

  return (
    <Card className="overflow-hidden">
      <div className="relative h-40 bg-stone-900">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={shop.name} className="h-full w-full object-cover opacity-80" />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl font-semibold text-stone-500">{getInitials(shop.name)}</div>
        )}
        {shop.distance !== null && shop.distance !== undefined && (
          <Badge className="absolute left-3 top-3 bg-white/90 text-stone-900">{shop.distance.toFixed(1)} km</Badge>
        )}
      </div>
      <div className="space-y-3 p-5">
        <div>
          <h3 className="text-lg font-semibold">{shop.name}</h3>
          <p className="flex items-center gap-1 text-sm text-stone-500"><MapPin className="h-4 w-4" /> {shop.address}, {shop.city}</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm text-stone-600 dark:text-stone-300">
          <span>{shop.services?.length ?? 0} servicios</span>
          <span>•</span>
          <span>{shop.barbers?.length ?? 0} barberos</span>
          {minPrice !== null && <><span>•</span><span>Desde {formatPrice(minPrice)}</span></>}
        </div>
        {todayHours && (
          <p className="flex items-center gap-1 text-sm text-stone-500"><Clock className="h-4 w-4" /> Hoy: {formatTime(todayHours.openTime)} - {formatTime(todayHours.closeTime)}</p>
        )}
        <div className="flex gap-2 pt-2">
          <Link href={`/barbershops/${shop.slug}`} className="flex-1 rounded-full border border-stone-300 px-4 py-2 text-center text-sm font-medium hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800">Ver detalles</Link>
          <Link href={`/barbershops/${shop.slug}/book`} className="flex-1 rounded-full bg-amber-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-amber-500">Reservar</Link>
        </div>
      </div>
    </Card>
  );
}
