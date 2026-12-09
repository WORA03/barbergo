import { redirect } from "next/navigation";
import { HoursForm } from "@/components/forms/hours-form";
import { requireUser } from "@/lib/auth";
import { requireCurrentBarbershop } from "@/server/services/shopContext";

export const dynamic = "force-dynamic";

export default async function HoursPage() {
  const user = await requireUser("/login");
  const shop = await requireCurrentBarbershop(user);
  if (!shop) redirect("/dashboard/barbershop");

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-semibold">Horarios de atención</h1>
        <p className="text-stone-500">Define cuándo abre y cierra {shop.name} cada día.</p>
      </div>
      <HoursForm barbershopId={shop.id} hours={shop.businessHours ?? []} />
    </div>
  );
}
