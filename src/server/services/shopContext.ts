import "server-only";

import type { Role } from "@prisma/client";
import { db } from "@/lib/db";
import { getBarbershopById, serializeBarbershop, type SerializedBarbershop } from "@/server/services/barbershopService";

export async function getCurrentBarbershop(user: { id: string; role: Role }): Promise<SerializedBarbershop | null> {
  const shop = await db.barbershop.findUnique({
    where: { ownerId: user.id },
    include: {
      services: { orderBy: [{ isActive: "desc" }, { price: "asc" }] },
      barbers: { orderBy: { name: "asc" } },
      businessHours: { orderBy: { dayOfWeek: "asc" } },
      images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
    },
  });
  if (!shop) return null;
  if (shop.ownerId !== user.id && user.role !== "SYSTEM_ADMIN") return null;
  return serializeBarbershop(shop);
}

export async function requireCurrentBarbershop(user: { id: string; role: Role }) {
  const shop = await getCurrentBarbershop(user);
  if (!shop) return null;
  return getBarbershopById(shop.id);
}
