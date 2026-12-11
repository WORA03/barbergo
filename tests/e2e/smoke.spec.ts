import { expect, test } from "@playwright/test";

const CUSTOMER_EMAIL = process.env.SEED_CUSTOMER_EMAIL ?? "customer@barbergo.local";
const CUSTOMER_PASSWORD = process.env.SEED_CUSTOMER_PASSWORD ?? "Customer123!";

test.describe("BarberGo E2E", () => {
  test("la página de inicio carga y muestra el llamado a la acción", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Reserva tu corte/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Buscar barberías/ })).toBeVisible();
  });

  test("un visitante puede navegar a registro e inicio de sesión", async ({ page }) => {
    await page.goto("/register");
    await expect(page.getByRole("heading", { name: "Crear cuenta" })).toBeVisible();
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Iniciar sesión" })).toBeVisible();
  });

  test("la búsqueda de barberías lista negocios del seed", async ({ page }) => {
    await page.goto("/barbershops");
    await expect(page.getByRole("heading", { name: "Descubre barberías" })).toBeVisible();
    await expect(page.getByText("Barbería El Trono")).toBeVisible();
  });

  test("el detalle de una barbería muestra servicios", async ({ page }) => {
    await page.goto("/barbershops/el-trono");
    await expect(page.getByText("Corte clásico")).toBeVisible();
  });

  test("login con credenciales incorrectas muestra error", async ({ page }) => {
    await page.goto("/login");
    await page.locator('input[name="email"]').fill("nadie@barbergo.test");
    await page.locator('input[name="password"]').fill("wrong-password");
    await page.getByRole("button", { name: /iniciar sesión|entrar|acceder/i }).click();
    await expect(page.getByText(/inválid|incorrect|error/i)).toBeVisible({ timeout: 10_000 });
  });

  test("un cliente puede iniciar sesión con la cuenta demo", async ({ page }) => {
    await page.goto("/login");
    await page.locator('input[name="email"]').fill(CUSTOMER_EMAIL);
    await page.locator('input[name="password"]').fill(CUSTOMER_PASSWORD);
    await page.getByRole("button", { name: /iniciar sesión|entrar|acceder/i }).click();
    await expect(page).toHaveURL(/dashboard/, { timeout: 10_000 });
    await expect(page.getByRole("heading", { name: /Hola/ })).toBeVisible();
  });
});
