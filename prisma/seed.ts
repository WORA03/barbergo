import "dotenv/config";
import { PrismaClient, Role, SlotStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "admin@barbergo.test";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "Demo1234!";
const CUSTOMER_EMAIL = process.env.SEED_CUSTOMER_EMAIL ?? "cliente@barbergo.test";
const CUSTOMER_PASSWORD = process.env.SEED_CUSTOMER_PASSWORD ?? "Demo1234!";
const SHOP_PASSWORD = process.env.SEED_SHOP_PASSWORD ?? "Demo1234!";

const shops = [
  {
    name: "Barbería El Trono",
    slug: "el-trono",
    description: "Cortes clásicos, fade moderno y barba perfilada en el corazón de Gazcue.",
    address: "Av. Mexico 45",
    city: "Santo Domingo",
    latitude: 18.4712,
    longitude: -69.8923,
    phone: "809-555-0101",
    email: "eltrono@barbergo.test",
  },
  {
    name: "Navaja Fine Grooming",
    slug: "navaja-fine-grooming",
    description: "Especialistas en navaja, tratamientos faciales y diseño de cejas.",
    address: "Calle El Conde 102",
    city: "Santo Domingo",
    latitude: 18.4685,
    longitude: -69.8851,
    phone: "809-555-0102",
    email: "navaja@barbergo.test",
  },
  {
    name: "The Blade Lounge",
    slug: "the-blade-lounge",
    description: "Barbería lounge con ambiente premium, música en vivo los viernes.",
    address: "Prol. Churchill 88",
    city: "Santo Domingo",
    latitude: 18.4650,
    longitude: -69.8990,
    phone: "809-555-0103",
    email: "theblade@barbergo.test",
  },
];

const shopData = [
  {
    services: [
      { name: "Corte clásico", description: "Tijera o máquina, acabado tradicional.", durationMinutes: 30, price: 500 },
      { name: "Fade / Degradado", description: "Degradado moderno con navaja.", durationMinutes: 40, price: 700 },
      { name: "Barba perfilada", description: "Perfilado, toalla caliente y bálsamo.", durationMinutes: 25, price: 450 },
      { name: "Corte + barba", description: "Paquete completo.", durationMinutes: 60, price: 1000 },
    ],
    barbers: ["Carlos Méndez", "Luis Herrera"],
  },
  {
    services: [
      { name: "Corte con navaja", description: "Acabado con navaja tradicional.", durationMinutes: 35, price: 650 },
      { name: "Diseño de cejas", description: "Perfilado y depilación de cejas.", durationMinutes: 15, price: 300 },
      { name: "Tratamiento facial", description: "Limpieza profunda y mascarilla.", durationMinutes: 30, price: 550 },
      { name: "Shampoo + corte", description: "Lavado premium antes del corte.", durationMinutes: 45, price: 800 },
    ],
    barbers: ["Miguel Santos", "Ana Rivera"],
  },
  {
    services: [
      { name: "Corte premium", description: "Corte personalizado con consulta.", durationMinutes: 45, price: 900 },
      { name: "Fade + barba", description: "Degradado y arreglo de barba completo.", durationMinutes: 75, price: 1400 },
      { name: "Corte infantil", description: "Para niños menores de 12 años.", durationMinutes: 25, price: 400 },
    ],
    barbers: ["Jorge Peña", "Rafael Ortiz"],
  },
];

async function main() {
  const [adminHash, customerHash, shopHash] = await Promise.all([
    bcrypt.hash(ADMIN_PASSWORD, 10),
    bcrypt.hash(CUSTOMER_PASSWORD, 10),
    bcrypt.hash(SHOP_PASSWORD, 10),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { role: Role.SYSTEM_ADMIN, isActive: true },
    create: {
      email: ADMIN_EMAIL,
      passwordHash: adminHash,
      name: "Admin Sistema",
      phone: "809-000-0000",
      role: Role.SYSTEM_ADMIN,
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: CUSTOMER_EMAIL },
    update: { isActive: true },
    create: {
      email: CUSTOMER_EMAIL,
      passwordHash: customerHash,
      name: "Cliente Demo",
      phone: "809-111-2222",
      role: Role.CUSTOMER,
    },
  });

  for (let i = 0; i < shops.length; i++) {
    const data = shops[i];
    const detail = shopData[i];
    const ownerEmail = `dueno${i + 1}@barbergo.test`;
    const owner = await prisma.user.upsert({
      where: { email: ownerEmail },
      update: { role: Role.BARBER_SHOP_ADMIN, isActive: true },
      create: {
        email: ownerEmail,
        passwordHash: shopHash,
        name: `Dueño ${data.name}`,
        phone: data.phone,
        role: Role.BARBER_SHOP_ADMIN,
      },
    });

    const shop = await prisma.barbershop.upsert({
      where: { slug: data.slug },
      update: {
        ownerId: owner.id,
        name: data.name,
        description: data.description,
        address: data.address,
        city: data.city,
        latitude: data.latitude,
        longitude: data.longitude,
        phone: data.phone,
        email: data.email,
        isActive: true,
      },
      create: {
        ownerId: owner.id,
        name: data.name,
        slug: data.slug,
        description: data.description,
        address: data.address,
        city: data.city,
        latitude: data.latitude,
        longitude: data.longitude,
        phone: data.phone,
        email: data.email,
      },
    });

    await prisma.barbershopImage.upsert({
      where: { id: `${shop.id}-cover` },
      update: {},
      create: { id: `${shop.id}-cover`, barbershopId: shop.id, url: "/images/placeholder.svg", alt: `${data.name} portada`, sortOrder: 0 },
    });

    for (const service of detail.services) {
      await prisma.service.upsert({
        where: { id: `${shop.id}-${service.name.toLowerCase().replace(/\s+/g, "-")}` },
        update: { ...service, price: service.price },
        create: { id: `${shop.id}-${service.name.toLowerCase().replace(/\s+/g, "-")}`, barbershopId: shop.id, ...service },
      });
    }

    for (const barberName of detail.barbers) {
      await prisma.barber.upsert({
        where: { id: `${shop.id}-${barberName.toLowerCase().replace(/\s+/g, "-")}` },
        update: { name: barberName, isActive: true },
        create: { id: `${shop.id}-${barberName.toLowerCase().replace(/\s+/g, "-")}`, barbershopId: shop.id, name: barberName, bio: `Barbero de ${data.name}` },
      });
    }

    for (let day = 0; day < 7; day++) {
      const isClosed = day === 1;
      await prisma.businessHour.upsert({
        where: { barbershopId_dayOfWeek: { barbershopId: shop.id, dayOfWeek: day } },
        update: { isClosed, openTime: "09:00", closeTime: "19:00" },
        create: { barbershopId: shop.id, dayOfWeek: day, openTime: "09:00", closeTime: "19:00", isClosed },
      });
    }

    const services = await prisma.service.findMany({ where: { barbershopId: shop.id, isActive: true } });
    const barbers = await prisma.barber.findMany({ where: { barbershopId: shop.id, isActive: true } });
    const times = ["10:00", "12:00", "15:00", "17:00"];
    for (let offset = 1; offset <= 7; offset++) {
      const date = new Date();
      date.setDate(date.getDate() + offset);
      date.setHours(0, 0, 0, 0);
      if (date.getDay() === 1) continue;
      for (const barber of barbers) {
        for (const service of services) {
          for (const startTime of times) {
            const [h, m] = startTime.split(":").map(Number);
            const end = new Date(date);
            end.setHours(h, m + service.durationMinutes, 0, 0);
            const endTime = `${String(end.getHours()).padStart(2, "0")}:${String(end.getMinutes()).padStart(2, "0")}`;
            await prisma.appointmentSlot.upsert({
              where: { barberId_serviceId_date_startTime: { barberId: barber.id, serviceId: service.id, date, startTime } },
              update: {},
              create: { barbershopId: shop.id, barberId: barber.id, serviceId: service.id, date, startTime, endTime, status: SlotStatus.AVAILABLE },
            });
          }
        }
      }
    }
  }

  console.log("Seed completado.");
  console.log("Admin:", admin.email);
  console.log("Cliente:", customer.email);
  console.log("Contraseñas desde SEED_* en .env (por defecto Demo1234!).");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
