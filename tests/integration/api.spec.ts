import { expect, test, type APIRequestContext } from "@playwright/test";

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "admin@barbergo.local";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "Admin123!";
const CUSTOMER_EMAIL = process.env.SEED_CUSTOMER_EMAIL ?? "customer@barbergo.local";
const CUSTOMER_PASSWORD = process.env.SEED_CUSTOMER_PASSWORD ?? "Customer123!";

function uniqueEmail(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}@barbergo.test`;
}

async function registerCustomer(request: APIRequestContext) {
  const email = uniqueEmail("apitest");
  const res = await request.post("/api/auth/register", {
    data: { name: "Cliente API Test", email, password: "Test1234!", phone: "809-555-0100" },
  });
  expect(res.status()).toBe(201);
  return { email, password: "Test1234!" };
}

async function login(request: APIRequestContext, email: string, password: string) {
  const res = await request.post("/api/auth/login", { data: { email, password } });
  expect(res.status()).toBe(200);
  return res.json();
}

// Próximo día hábil (lun-sáb) a partir de mañana, para que el seed genere slots.
function nextBookableDate() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 1);
  while (d.getUTCDay() === 0) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

test.describe("API — autenticación", () => {
  test("registro crea usuario y sesión (201)", async ({ request }) => {
    const res = await request.post("/api/auth/register", {
      data: { name: "Nuevo Usuario", email: uniqueEmail("reg"), password: "Clave1234!" },
    });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.user.email).toContain("@barbergo.test");
    expect(body.user).not.toHaveProperty("passwordHash");
  });

  test("registro con email duplicado devuelve 409", async ({ request }) => {
    await request.post("/api/auth/logout");
    const creds = await registerCustomer(request);
    await request.post("/api/auth/logout");
    const res = await request.post("/api/auth/register", {
      data: { name: "Duplicado", email: creds.email, password: "Otra1234!" },
    });
    expect(res.status()).toBe(409);
  });

  test("login con contraseña incorrecta devuelve 401", async ({ request }) => {
    await request.post("/api/auth/logout");
    const res = await request.post("/api/auth/login", {
      data: { email: CUSTOMER_EMAIL, password: "wrong-password" },
    });
    expect(res.status()).toBe(401);
  });

  test("login válido devuelve usuario sin passwordHash", async ({ request }) => {
    await request.post("/api/auth/logout");
    const body = await login(request, CUSTOMER_EMAIL, CUSTOMER_PASSWORD);
    expect(body.user.email).toBe(CUSTOMER_EMAIL);
    expect(body.user).not.toHaveProperty("passwordHash");
  });

  test("/api/auth/me sin sesión devuelve 401", async ({ request }) => {
    await request.post("/api/auth/logout");
    const res = await request.get("/api/auth/me");
    expect(res.status()).toBe(401);
  });
});

test.describe("API — descubrimiento de barberías", () => {
  test("GET /api/barbershops lista barberías públicas", async ({ request }) => {
    const res = await request.get("/api/barbershops");
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.barbershops.length).toBeGreaterThanOrEqual(3);
    expect(body.barbershops[0]).not.toHaveProperty("ownerId");
  });

  test("GET /api/barbershops?city= filtra por ciudad", async ({ request }) => {
    const res = await request.get("/api/barbershops?city=Santo%20Domingo");
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.barbershops.length).toBeGreaterThanOrEqual(1);
    for (const shop of body.barbershops) {
      expect(shop.city).toMatch(/Santo Domingo/i);
    }
  });

  test("GET by-slug devuelve detalle con servicios y barberos", async ({ request }) => {
    const res = await request.get("/api/barbershops/by-slug/el-trono");
    expect(res.status()).toBe(200);
    const { barbershop } = await res.json();
    expect(barbershop.slug).toBe("el-trono");
    expect(barbershop.services.length).toBeGreaterThanOrEqual(1);
    expect(barbershop.barbers.length).toBeGreaterThanOrEqual(1);
  });

  test("GET by-slug inexistente devuelve 404", async ({ request }) => {
    const res = await request.get("/api/barbershops/by-slug/no-existe-xyz");
    expect(res.status()).toBe(404);
  });
});

test.describe("API — disponibilidad y reserva de citas", () => {
  test("flujo completo: disponibilidad → reserva → conflicto → cancelación", async ({ request }) => {
    await registerCustomer(request);
    const { barbershop } = await (await request.get("/api/barbershops/by-slug/el-trono")).json();
    const service = barbershop.services[0];
    const barber = barbershop.barbers[0];
    const date = nextBookableDate();

    const avail = await request.get(
      `/api/barbershops/by-slug/el-trono/availability?serviceId=${service.id}&barberId=${barber.id}&date=${date}`,
    );
    expect(avail.status()).toBe(200);
    const { slots } = await avail.json();
    expect(slots.length).toBeGreaterThan(0);
    const slot = slots[0];

    const booking = {
      barbershopId: barbershop.id,
      serviceId: service.id,
      barberId: barber.id,
      date,
      startTime: slot.startTime,
      notes: "Reserva desde test de integración",
    };

    const created = await request.post("/api/appointments", { data: booking });
    expect(created.status()).toBe(201);
    const { appointment } = await created.json();
    expect(appointment.status).toBe("PENDING_PAYMENT");

    // Doble reserva del mismo horario → 409
    const duplicate = await request.post("/api/appointments", { data: booking });
    expect(duplicate.status()).toBe(409);

    // La cita aparece en el historial del cliente
    const mine = await request.get("/api/appointments");
    expect(mine.status()).toBe(200);
    const { appointments } = await mine.json();
    expect(appointments.some((a: { id: string }) => a.id === appointment.id)).toBe(true);

    // Cancelación permitida por política
    const cancel = await request.post(`/api/appointments/${appointment.id}/cancel`);
    expect(cancel.status()).toBe(200);
    const { appointment: cancelled } = await cancel.json();
    expect(cancelled.status).toBe("CANCELLED");

    // Regresión: el slot liberado debe poder reservarse de nuevo (antes daba 500 por slotId único)
    const rebooked = await request.post("/api/appointments", { data: booking });
    expect(rebooked.status()).toBe(201);
    const { appointment: second } = await rebooked.json();
    expect(second.status).toBe("PENDING_PAYMENT");
    await request.post(`/api/appointments/${second.id}/cancel`);
  });

  test("reserva sin sesión devuelve 401", async ({ request }) => {
    await request.post("/api/auth/logout");
    const res = await request.post("/api/appointments", {
      data: {
        barbershopId: "x", serviceId: "x", barberId: "x",
        date: "2030-01-06", startTime: "10:00",
      },
    });
    expect(res.status()).toBe(401);
  });

  test("reserva con fecha inválida devuelve 422", async ({ request }) => {
    await registerCustomer(request);
    const res = await request.post("/api/appointments", {
      data: {
        barbershopId: "x", serviceId: "x", barberId: "x",
        date: "06/01/2030", startTime: "10:00",
      },
    });
    expect(res.status()).toBe(422);
  });
});

test.describe("API — autorización y administración", () => {
  test("cliente no puede acceder a endpoints de admin (403)", async ({ request }) => {
    await registerCustomer(request);
    for (const path of ["/api/admin/users", "/api/admin/stats", "/api/admin/appointments"]) {
      const res = await request.get(path);
      expect(res.status(), `${path} debería dar 403`).toBe(403);
    }
  });

  test("admin puede listar usuarios y estadísticas", async ({ request }) => {
    await request.post("/api/auth/logout");
    await login(request, ADMIN_EMAIL, ADMIN_PASSWORD);
    const users = await request.get("/api/admin/users");
    expect(users.status()).toBe(200);
    const usersBody = await users.json();
    for (const u of usersBody.users) expect(u).not.toHaveProperty("passwordHash");

    const stats = await request.get("/api/admin/stats");
    expect(stats.status()).toBe(200);
    const statsBody = await stats.json();
    expect(statsBody.stats.users).toBeGreaterThan(0);
  });

  test("filtro de estado inválido devuelve 422", async ({ request }) => {
    await request.post("/api/auth/logout");
    await login(request, ADMIN_EMAIL, ADMIN_PASSWORD);
    const res = await request.get("/api/admin/appointments?status=INVALIDO");
    expect(res.status()).toBe(422);
  });

  test("endpoints admin sin sesión devuelven 401", async ({ request }) => {
    await request.post("/api/auth/logout");
    const res = await request.get("/api/admin/users");
    expect(res.status()).toBe(401);
  });
});
