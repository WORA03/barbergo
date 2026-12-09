import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser("/login");
  if (user.role === "SYSTEM_ADMIN") redirect("/dashboard/admin");
  if (user.role === "BARBER_SHOP_ADMIN") redirect("/dashboard/barbershop");
  redirect("/dashboard/customer");
}
