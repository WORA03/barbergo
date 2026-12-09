import "server-only";

import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { flattenZodErrors } from "@/lib/validations";

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export function unauthorized(message = "Debes iniciar sesión para continuar.") {
  return jsonError(message, 401);
}

export function forbidden(message = "No tienes permisos para realizar esta acción.") {
  return jsonError(message, 403);
}

export function notFound(message = "Recurso no encontrado.") {
  return jsonError(message, 404);
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return jsonError("Los datos enviados no son válidos.", 422, flattenZodErrors(error));
  }

  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") return unauthorized();
    if (error.message === "FORBIDDEN") return forbidden();
    if (error.message === "NOT_FOUND") return notFound();
    if (error.message === "CONFLICT") return jsonError("La solicitud entra en conflicto con el estado actual.", 409);
    if (error.message === "PAYMENT_NOT_CONFIGURED") {
      return jsonError("El proveedor de pagos no está configurado en este entorno.", 503);
    }
    if (error.message === "SLOT_UNAVAILABLE") {
      return jsonError("El horario seleccionado ya no está disponible.", 409);
    }
    if (error.message === "CANCELLATION_NOT_ALLOWED") {
      return jsonError("Esta cita no puede cancelarse según la política vigente.", 409);
    }
    if (error.message === "EMAIL_ALREADY_EXISTS") {
      return jsonError("Ya existe una cuenta con este correo electrónico.", 409);
    }
    if (error.message === "INVALID_CURRENT_PASSWORD") {
      return jsonError("La contraseña actual no es correcta.", 400);
    }
    if (error.message === "INVALID_CREDENTIALS") {
      return jsonError("Correo electrónico o contraseña incorrectos.", 401);
    }
    if (error.message === "INVALID_JSON") {
      return jsonError("El cuerpo de la solicitud no es un JSON válido.", 400);
    }
    if (error.message === "BARBERSHOP_ALREADY_EXISTS") {
      return jsonError("Ya registraste una barbería.", 409);
    }
    if (error.message === "SLUG_ALREADY_EXISTS") {
      return jsonError("El slug ya está en uso.", 409);
    }
    if (error.message === "INVALID_SLUG" || error.message === "INVALID_HOURS" || error.message === "INVALID_DATE_RANGE") {
      return jsonError("Los datos enviados no son válidos.", 422);
    }
    if (error.message === "DATE_RANGE_TOO_LARGE") {
      return jsonError("El rango de fechas no puede superar 31 días.", 422);
    }
    if (error.message === "SLOT_LOCKED") {
      return jsonError("El horario está reservado o ya fue utilizado.", 409);
    }
    if (error.message === "SERVICE_NOT_FOUND" || error.message === "BARBER_NOT_FOUND") {
      return jsonError("Servicio o barbero no encontrado.", 404);
    }
    if (error.message === "CANNOT_DEACTIVATE_SELF") {
      return jsonError("No puedes desactivar tu propia cuenta.", 400);
    }
    console.error(error);
    return jsonError("Ocurrió un error inesperado. Inténtalo nuevamente.", 500);
  }

  console.error(error);
  return jsonError("Ocurrió un error inesperado. Inténtalo nuevamente.", 500);
}

export async function parseJsonBody<T = unknown>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    throw new Error("INVALID_JSON");
  }
}
