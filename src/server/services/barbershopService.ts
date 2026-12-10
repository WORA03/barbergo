import "server-only";

import type {
  Barber,
  Barbershop,
  BarbershopImage,
  BusinessHour,
  Prisma,
  Role,
  Service,
} from "@prisma/client";
import { db } from "@/lib/db";
import { slugify, timeToMinutes, minutesToTime } from "@/lib/utils";
import type {
  barberSchema,
  barbershopSchema,
  businessHoursSchema,
  imageSchema,
  serviceSchema,
  slotGenerateSchema,
} from "@/lib/validations";
import type { z } from "zod";

type Actor = { id: string; role: Role };
type ShopRelations = {
  services?: Service[];
  barbers?: Barber[];
  businessHours?: BusinessHour[];
  images?: BarbershopImage[];
};
export type SerializedService = Omit<Service, "price"> & { price: number };
export type SerializedBarber = Barber;
export type SerializedBusinessHour = BusinessHour;
export type SerializedImage = BarbershopImage;
export type SerializedBarbershop = Omit<Barbershop, "ownerId" | "services" | "barbers" | "businessHours" | "images"> & {
  services?: SerializedService[];
  barbers?: SerializedBarber[];
  businessHours?: SerializedBusinessHour[];
  images?: SerializedImage[];
};

export function serializeService(service: Service): SerializedService {
  return { ...service, price: Number(service.price) };
}

export function serializeBarbershop(shop: Barbershop & ShopRelations): SerializedBarbershop {
  const rest = { ...shop };
  delete (rest as { ownerId?: string }).ownerId;
  return {
    ...rest,
    services: shop.services?.map(serializeService),
    barbers: shop.barbers,
    businessHours: shop.businessHours,
    images: shop.images,
  };
}

function parseDateOnly(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function slotDateTime(date: Date, startTime: string) {
  return new Date(`${dateKey(date)}T${startTime}:00`);
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function getBarbershopForActor(barbershopId: string, actor: Actor) {
  const shop = await db.barbershop.findUnique({ where: { id: barbershopId } });
  if (!shop) throw new Error("NOT_FOUND");
  if (shop.ownerId !== actor.id && actor.role !== "SYSTEM_ADMIN") throw new Error("FORBIDDEN");
  return shop;
}

export async function listBarbershops(filters: {
  q?: string;
  city?: string;
  serviceId?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
}) {
  const where: Prisma.BarbershopWhereInput = {
    isActive: true,
    ...(filters.q
      ? {
          OR: ["name", "description", "address", "city"].map((field) => ({
            [field]: { contains: filters.q, mode: "insensitive" },
          })),
        }
      : {}),
    ...(filters.city ? { city: { contains: filters.city, mode: "insensitive" } } : {}),
    ...(filters.serviceId
      ? { services: { some: { id: filters.serviceId, isActive: true } } }
      : {}),
  };

  const shops = await db.barbershop.findMany({
    where,
    include: {
      services: { where: { isActive: true }, orderBy: { price: "asc" } },
      businessHours: { orderBy: { dayOfWeek: "asc" } },
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      barbers: { where: { isActive: true } },
    },
    orderBy: { name: "asc" },
    take: 100,
  });

  let results = shops.map((shop) => {
    const serialized = serializeBarbershop(shop);
    const distance =
      filters.lat !== undefined && filters.lng !== undefined && shop.latitude !== null && shop.longitude !== null
        ? haversineKm(filters.lat, filters.lng, shop.latitude, shop.longitude)
        : null;
    return { ...serialized, distance };
  });

  const radiusKm = filters.radiusKm;
  if (filters.lat !== undefined && filters.lng !== undefined && radiusKm) {
    results = results.filter((shop) => shop.distance !== null && shop.distance <= radiusKm);
  }

  results.sort((a, b) => {
    if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
    if (a.distance !== null) return -1;
    if (b.distance !== null) return 1;
    return a.name.localeCompare(b.name);
  });

  return results.slice(0, 50);
}

export async function getBarbershopBySlug(slug: string) {
  const shop = await db.barbershop.findUnique({
    where: { slug },
    include: {
      services: { where: { isActive: true }, orderBy: [{ price: "asc" }, { name: "asc" }] },
      barbers: { where: { isActive: true }, orderBy: { name: "asc" } },
      businessHours: { orderBy: { dayOfWeek: "asc" } },
      images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
    },
  });
  if (!shop || !shop.isActive) return null;
  return serializeBarbershop(shop);
}

export async function getBarbershopById(id: string) {
  const shop = await db.barbershop.findUnique({
    where: { id },
    include: {
      services: { orderBy: [{ isActive: "desc" }, { price: "asc" }] },
      barbers: { orderBy: { name: "asc" } },
      businessHours: { orderBy: { dayOfWeek: "asc" } },
      images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
      owner: { select: { id: true, name: true, email: true } },
    },
  });
  if (!shop) return null;
  return { ...serializeBarbershop(shop as Barbershop & ShopRelations & { owner: unknown }), ownerId: shop.ownerId };
}

export async function createBarbershop(ownerId: string, input: z.infer<typeof barbershopSchema>) {
  const existing = await db.barbershop.findUnique({ where: { ownerId } });
  if (existing) throw new Error("BARBERSHOP_ALREADY_EXISTS");

  const slug = input.slug?.trim() ? slugify(input.slug) : slugify(input.name);
  if (!slug) throw new Error("INVALID_SLUG");
  const slugExists = await db.barbershop.findUnique({ where: { slug } });
  if (slugExists) throw new Error("SLUG_ALREADY_EXISTS");

  return db.$transaction(async (tx) => {
    const shop = await tx.barbershop.create({
      data: {
        ownerId,
        name: input.name,
        slug,
        description: input.description || null,
        address: input.address,
        city: input.city,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
        phone: input.phone || null,
        email: input.email || null,
        logoUrl: input.logoUrl || null,
        coverImageUrl: input.coverImageUrl || null,
        businessHours: {
          create: [
            { dayOfWeek: 1, openTime: "09:00", closeTime: "19:00" },
            { dayOfWeek: 2, openTime: "09:00", closeTime: "19:00" },
            { dayOfWeek: 3, openTime: "09:00", closeTime: "19:00" },
            { dayOfWeek: 4, openTime: "09:00", closeTime: "19:00" },
            { dayOfWeek: 5, openTime: "09:00", closeTime: "19:00" },
            { dayOfWeek: 6, openTime: "09:00", closeTime: "19:00" },
            { dayOfWeek: 0, openTime: "09:00", closeTime: "17:00" },
          ],
        },
      },
      include: { businessHours: true, services: true, barbers: true, images: true },
    });

    await tx.user.updateMany({
      where: { id: ownerId, role: "CUSTOMER" },
      data: { role: "BARBER_SHOP_ADMIN" },
    });

    return shop;
  });
}

export async function updateBarbershop(barbershopId: string, actor: Actor, input: z.infer<typeof barbershopSchema>) {
  await getBarbershopForActor(barbershopId, actor);
  const data: Prisma.BarbershopUpdateInput = {
    name: input.name,
    description: input.description || null,
    address: input.address,
    city: input.city,
    latitude: input.latitude ?? null,
    longitude: input.longitude ?? null,
    phone: input.phone || null,
    email: input.email || null,
    logoUrl: input.logoUrl || null,
    coverImageUrl: input.coverImageUrl || null,
  };

  if (input.slug?.trim()) {
    const slug = slugify(input.slug);
    const existing = await db.barbershop.findUnique({ where: { slug } });
    if (existing && existing.id !== barbershopId) throw new Error("SLUG_ALREADY_EXISTS");
    data.slug = slug;
  }

  return db.barbershop.update({ where: { id: barbershopId }, data });
}

export async function addService(barbershopId: string, actor: Actor, input: z.infer<typeof serviceSchema>) {
  await getBarbershopForActor(barbershopId, actor);
  const service = await db.service.create({
    data: {
      barbershopId,
      name: input.name,
      description: input.description || null,
      durationMinutes: input.durationMinutes,
      price: input.price,
    },
  });
  return serializeService(service);
}

export async function updateService(serviceId: string, actor: Actor, input: z.infer<typeof serviceSchema>) {
  const service = await db.service.findUnique({ where: { id: serviceId }, include: { barbershop: true } });
  if (!service) throw new Error("NOT_FOUND");
  if (service.barbershop.ownerId !== actor.id && actor.role !== "SYSTEM_ADMIN") throw new Error("FORBIDDEN");

  const updated = await db.service.update({
    where: { id: serviceId },
    data: {
      name: input.name,
      description: input.description || null,
      durationMinutes: input.durationMinutes,
      price: input.price,
      isActive: true,
    },
  });
  return serializeService(updated);
}

export async function deleteService(serviceId: string, actor: Actor) {
  const service = await db.service.findUnique({ where: { id: serviceId }, include: { barbershop: true } });
  if (!service) throw new Error("NOT_FOUND");
  if (service.barbershop.ownerId !== actor.id && actor.role !== "SYSTEM_ADMIN") throw new Error("FORBIDDEN");
  await db.service.update({ where: { id: serviceId }, data: { isActive: false } });
}

export async function setBusinessHours(barbershopId: string, actor: Actor, hours: z.infer<typeof businessHoursSchema>) {
  await getBarbershopForActor(barbershopId, actor);
  for (const hour of hours) {
    if (!hour.isClosed && timeToMinutes(hour.closeTime) <= timeToMinutes(hour.openTime)) {
      throw new Error("INVALID_HOURS");
    }
  }

  await db.$transaction([
    db.businessHour.deleteMany({ where: { barbershopId } }),
    db.businessHour.createMany({
      data: hours.map((hour) => ({
        barbershopId,
        dayOfWeek: hour.dayOfWeek,
        openTime: hour.isClosed ? "00:00" : hour.openTime,
        closeTime: hour.isClosed ? "00:00" : hour.closeTime,
        isClosed: Boolean(hour.isClosed),
      })),
    }),
  ]);
}

export async function addBarber(barbershopId: string, actor: Actor, input: z.infer<typeof barberSchema>) {
  await getBarbershopForActor(barbershopId, actor);
  return db.barber.create({
    data: { barbershopId, name: input.name, bio: input.bio || null, avatarUrl: input.avatarUrl || null },
  });
}

export async function updateBarber(barberId: string, actor: Actor, input: z.infer<typeof barberSchema>) {
  const barber = await db.barber.findUnique({ where: { id: barberId }, include: { barbershop: true } });
  if (!barber) throw new Error("NOT_FOUND");
  if (barber.barbershop.ownerId !== actor.id && actor.role !== "SYSTEM_ADMIN") throw new Error("FORBIDDEN");
  return db.barber.update({
    where: { id: barberId },
    data: { name: input.name, bio: input.bio || null, avatarUrl: input.avatarUrl || null, isActive: true },
  });
}

export async function deleteBarber(barberId: string, actor: Actor) {
  const barber = await db.barber.findUnique({ where: { id: barberId }, include: { barbershop: true } });
  if (!barber) throw new Error("NOT_FOUND");
  if (barber.barbershop.ownerId !== actor.id && actor.role !== "SYSTEM_ADMIN") throw new Error("FORBIDDEN");
  await db.barber.update({ where: { id: barberId }, data: { isActive: false } });
}

export async function addBarbershopImage(barbershopId: string, actor: Actor, input: z.infer<typeof imageSchema>) {
  await getBarbershopForActor(barbershopId, actor);
  const count = await db.barbershopImage.count({ where: { barbershopId } });
  return db.barbershopImage.create({
    data: { barbershopId, url: input.url, alt: input.alt || null, sortOrder: count },
  });
}

export async function deleteBarbershopImage(imageId: string, actor: Actor) {
  const image = await db.barbershopImage.findUnique({ where: { id: imageId }, include: { barbershop: true } });
  if (!image) throw new Error("NOT_FOUND");
  if (image.barbershop.ownerId !== actor.id && actor.role !== "SYSTEM_ADMIN") throw new Error("FORBIDDEN");
  await db.barbershopImage.delete({ where: { id: imageId } });
}

async function createSlotsForDate(input: {
  barbershopId: string;
  barberId: string;
  serviceId: string;
  date: Date;
  intervalMinutes: number;
}) {
  const [service, barber, hour] = await Promise.all([
    db.service.findFirst({ where: { id: input.serviceId, barbershopId: input.barbershopId, isActive: true } }),
    db.barber.findFirst({ where: { id: input.barberId, barbershopId: input.barbershopId, isActive: true } }),
    db.businessHour.findUnique({
      where: { barbershopId_dayOfWeek: { barbershopId: input.barbershopId, dayOfWeek: input.date.getUTCDay() } },
    }),
  ]);

  if (!service || !barber || !hour || hour.isClosed) return 0;

  const open = timeToMinutes(hour.openTime);
  const close = timeToMinutes(hour.closeTime);
  const duration = service.durationMinutes;
  const data: Prisma.AppointmentSlotCreateManyInput[] = [];

  for (let start = open; start + duration <= close; start += input.intervalMinutes) {
    const startTime = minutesToTime(start);
    const candidateDateTime = slotDateTime(input.date, startTime);
    if (candidateDateTime.getTime() <= Date.now()) continue;
    data.push({
      barbershopId: input.barbershopId,
      barberId: input.barberId,
      serviceId: input.serviceId,
      date: input.date,
      startTime,
      endTime: minutesToTime(start + duration),
      status: "AVAILABLE",
    });
  }

  if (data.length === 0) return 0;
  const result = await db.appointmentSlot.createMany({ data, skipDuplicates: true });
  return result.count;
}

export async function ensureSlotsForServiceDate(input: {
  barbershopId: string;
  barberId: string;
  serviceId: string;
  date: string;
  intervalMinutes?: number;
}) {
  const date = parseDateOnly(input.date);
  await createSlotsForDate({
    barbershopId: input.barbershopId,
    barberId: input.barberId,
    serviceId: input.serviceId,
    date,
    intervalMinutes: input.intervalMinutes ?? 30,
  });

  return db.appointmentSlot.findMany({
    where: {
      barbershopId: input.barbershopId,
      barberId: input.barberId,
      serviceId: input.serviceId,
      date,
    },
    orderBy: { startTime: "asc" },
  });
}

export async function getAvailability(input: {
  barbershopId: string;
  barberId: string;
  serviceId: string;
  date: string;
}) {
  const date = parseDateOnly(input.date);
  const slots = await ensureSlotsForServiceDate({ ...input, date: input.date });
  const appointments = await db.appointment.findMany({
    where: {
      barberId: input.barberId,
      date,
      status: { not: "CANCELLED" },
    },
    select: { startTime: true, endTime: true },
  });
  const busy = appointments.map((appointment) => ({
    start: timeToMinutes(appointment.startTime),
    end: timeToMinutes(appointment.endTime),
  }));

  return slots
    .filter((slot) => slot.status === "AVAILABLE")
    .filter((slot) => {
      const start = timeToMinutes(slot.startTime);
      const end = timeToMinutes(slot.endTime);
      return !busy.some((range) => start < range.end && end > range.start);
    })
    .map((slot) => ({
      id: slot.id,
      startTime: slot.startTime,
      endTime: slot.endTime,
      status: slot.status,
    }));
}

export async function generateSlots(barbershopId: string, actor: Actor, input: z.infer<typeof slotGenerateSchema>) {
  await getBarbershopForActor(barbershopId, actor);
  const start = parseDateOnly(input.startDate);
  const end = parseDateOnly(input.endDate);
  if (end < start) throw new Error("INVALID_DATE_RANGE");
  const days = Math.floor((end.getTime() - start.getTime()) / 86_400_000) + 1;
  if (days > 31) throw new Error("DATE_RANGE_TOO_LARGE");

  let created = 0;
  for (let index = 0; index < days; index += 1) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    created += await createSlotsForDate({
      barbershopId,
      barberId: input.barberId,
      serviceId: input.serviceId,
      date,
      intervalMinutes: input.intervalMinutes,
    });
  }
  return { created };
}

export async function listSlots(barbershopId: string, actor: Actor, filters: { date?: string; status?: string }) {
  await getBarbershopForActor(barbershopId, actor);
  return db.appointmentSlot.findMany({
    where: {
      barbershopId,
      ...(filters.date ? { date: parseDateOnly(filters.date) } : { date: { gte: parseDateOnly(new Date().toISOString().slice(0, 10)) } }),
      ...(filters.status ? { status: filters.status as never } : {}),
    },
    include: { barber: { select: { id: true, name: true } }, service: { select: { id: true, name: true } } },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
    take: 300,
  });
}

export async function setSlotStatus(slotId: string, actor: Actor, status: "AVAILABLE" | "BLOCKED") {
  const slot = await db.appointmentSlot.findUnique({ where: { id: slotId }, include: { barbershop: true } });
  if (!slot) throw new Error("NOT_FOUND");
  if (slot.barbershop.ownerId !== actor.id && actor.role !== "SYSTEM_ADMIN") throw new Error("FORBIDDEN");
  if (slot.status === "BOOKED" || slot.status === "RESERVED") throw new Error("SLOT_LOCKED");
  return db.appointmentSlot.update({ where: { id: slotId }, data: { status } });
}
