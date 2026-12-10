import { expect, test } from "@playwright/test";

const CUSTOMER_EMAIL = process.env.SEED_CUSTOMER_EMAIL ?? "customer@barbergo.local";
const CUSTOMER_PASSWORD = process.env.SEED_CUSTOMER_PASSWORD ?? "Customer123!";
const OUT = "docs/testing/evidence";

test.describe("Evidencia visual", () => {
  test("captura pantallas clave de la aplicación", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });

    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Reserva tu corte/ })).toBeVisible();
    await page.screenshot({ path: `${OUT}/01-landing.png`, fullPage: true });

    await page.goto("/barbershops");
    await expect(page.getByRole("heading", { name: "Descubre barberías" })).toBeVisible();
    await page.screenshot({ path: `${OUT}/02-descubrimiento.png`, fullPage: true });

    await page.goto("/barbershops/el-trono");
    await expect(page.getByText("Corte clásico")).toBeVisible();
    await page.screenshot({ path: `${OUT}/03-detalle-barberia.png`, fullPage: true });

    await page.goto("/login");
    await page.screenshot({ path: `${OUT}/04-login.png`, fullPage: true });

    await page.goto("/register");
    await page.screenshot({ path: `${OUT}/05-registro.png`, fullPage: true });

    await page.goto("/login");
    await page.locator('input[name="email"]').fill(CUSTOMER_EMAIL);
    await page.locator('input[name="password"]').fill(CUSTOMER_PASSWORD);
    await page.getByRole("button", { name: /iniciar sesión|entrar|acceder/i }).click();
    await expect(page).toHaveURL(/dashboard/, { timeout: 10_000 });
    await page.screenshot({ path: `${OUT}/06-dashboard-cliente.png`, fullPage: true });

    await page.goto("/dashboard/customer/history");
    await page.screenshot({ path: `${OUT}/07-historial.png`, fullPage: true });
  });
});
