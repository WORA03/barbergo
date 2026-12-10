import { z } from "zod";

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const registerSchema = z.object({
  name: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres."),
  email: z.string().trim().email("Ingresa un correo electrónico válido.").toLowerCase(),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
  phone: z.string().trim().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Ingresa un correo electrónico válido.").toLowerCase(),
  password: z.string().min(1, "La contraseña es obligatoria."),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres."),
  phone: z.string().trim().optional(),
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1, "La contraseña actual es obligatoria."),
  newPassword: z.string().min(8, "La nueva contraseña debe tener al menos 8 caracteres."),
});

export const barbershopSchema = z.object({
  name: z.string().trim().min(2, "El nombre del negocio es obligatorio."),
  slug: z.string().trim().optional(),
  description: z.string().trim().optional(),
  address: z.string().trim().min(3, "La dirección es obligatoria."),
  city: z.string().trim().min(2, "La ciudad es obligatoria."),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  phone: z.string().trim().optional(),
  email: z.string().trim().email("Ingresa un correo electrónico válido.").optional().or(z.literal("")),
  logoUrl: z.string().trim().url("La URL del logo no es válida.").optional().or(z.literal("")),
  coverImageUrl: z.string().trim().url("La URL de portada no es válida.").optional().or(z.literal("")),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2, "El nombre del servicio es obligatorio."),
  description: z.string().trim().optional(),
  durationMinutes: z.coerce.number().int().min(5, "La duración mínima es 5 minutos.").max(480),
  price: z.coerce.number().positive("El precio debe ser mayor que cero."),
});

export const barberSchema = z.object({
  name: z.string().trim().min(2, "El nombre del barbero es obligatorio."),
  bio: z.string().trim().optional(),
  avatarUrl: z.string().trim().url("La URL del avatar no es válida.").optional().or(z.literal("")),
});

export const businessHourSchema = z.object({
  dayOfWeek: z.coerce.number().int().min(0).max(6),
  openTime: z.string().regex(timeRegex, "Formato de apertura inválido."),
  closeTime: z.string().regex(timeRegex, "Formato de cierre inválido."),
  isClosed: z.coerce.boolean().optional(),
});

export const businessHoursSchema = z
  .array(businessHourSchema)
  .length(7)
  .refine((hours) => new Set(hours.map((hour) => hour.dayOfWeek)).size === 7, {
    message: "Debe haber un horario por cada día de la semana.",
  });

export const imageSchema = z.object({
  url: z.string().trim().url("La URL de la imagen no es válida."),
  alt: z.string().trim().optional(),
});

export const appointmentCreateSchema = z.object({
  barbershopId: z.string().min(1),
  serviceId: z.string().min(1),
  barberId: z.string().min(1),
  date: z.string().regex(dateRegex, "Formato de fecha inválido."),
  startTime: z.string().regex(timeRegex, "Formato de hora inválido."),
  notes: z.string().trim().max(500).optional(),
});

export const slotGenerateSchema = z.object({
  serviceId: z.string().min(1),
  barberId: z.string().min(1),
  startDate: z.string().regex(dateRegex),
  endDate: z.string().regex(dateRegex),
  intervalMinutes: z.coerce.number().int().min(15).max(120).default(30),
});

export const appointmentStatusFilterSchema = z
  .enum(["PENDING_PAYMENT", "CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"])
  .optional();

export const slotStatusFilterSchema = z.enum(["AVAILABLE", "RESERVED", "BOOKED", "BLOCKED"]).optional();

export const roleFilterSchema = z.enum(["CUSTOMER", "BARBER_SHOP_ADMIN", "SYSTEM_ADMIN"]).optional();

export const dateFilterSchema = z.string().regex(dateRegex, "Formato de fecha inválido.").optional();

export const adminUserUpdateSchema = z.object({
  name: z.string().trim().min(2).optional(),
  email: z.string().trim().email().toLowerCase().optional(),
  phone: z.string().trim().optional(),
  role: z.enum(["CUSTOMER", "BARBER_SHOP_ADMIN", "SYSTEM_ADMIN"]).optional(),
  isActive: z.coerce.boolean().optional(),
});

export const adminBarbershopUpdateSchema = z.object({
  isActive: z.coerce.boolean().optional(),
});

export function flattenZodErrors(error: z.ZodError) {
  return error.flatten().fieldErrors;
}
