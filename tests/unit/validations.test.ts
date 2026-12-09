import { describe, expect, it } from "vitest";
import { appointmentCreateSchema, loginSchema, registerSchema, serviceSchema } from "@/lib/validations";

describe("schemas de validación", () => {
  it("registerSchema acepta datos válidos", () => {
    const result = registerSchema.safeParse({
      name: "Cliente Demo",
      email: "demo@barbergo.test",
      password: "Clave123!",
      phone: "809-555-0000",
    });
    expect(result.success).toBe(true);
  });

  it("registerSchema rechaza email inválido", () => {
    const result = registerSchema.safeParse({ name: "X", email: "no-es-email", password: "Clave123!", phone: "" });
    expect(result.success).toBe(false);
  });

  it("loginSchema requiere contraseña", () => {
    const result = loginSchema.safeParse({ email: "demo@barbergo.test", password: "" });
    expect(result.success).toBe(false);
  });

  it("serviceSchema valida precio y duración", () => {
    const ok = serviceSchema.safeParse({ name: "Corte", description: "", durationMinutes: 30, price: 500, isActive: true });
    const bad = serviceSchema.safeParse({ name: "Corte", description: "", durationMinutes: 0, price: -1, isActive: true });
    expect(ok.success).toBe(true);
    expect(bad.success).toBe(false);
  });

  it("appointmentCreateSchema exige slotId", () => {
    const result = appointmentCreateSchema.safeParse({ slotId: "", notes: "" });
    expect(result.success).toBe(false);
  });
});
