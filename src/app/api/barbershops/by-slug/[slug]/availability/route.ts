import { NextResponse } from "next/server";
import { getBarbershopBySlug, getAvailability } from "@/server/services/barbershopService";
import { handleApiError, notFound } from "@/lib/api";

export async function GET(request: Request, ctx: RouteContext<"/api/barbershops/by-slug/[slug]/availability">) {
  try {
    const { slug } = await ctx.params;
    const shop = await getBarbershopBySlug(slug);
    if (!shop) return notFound("Barbería no encontrada.");

    const { searchParams } = new URL(request.url);
    const serviceId = searchParams.get("serviceId");
    const barberId = searchParams.get("barberId");
    const date = searchParams.get("date");
    if (!serviceId || !barberId || !date) {
      return NextResponse.json({ error: "serviceId, barberId y date son obligatorios." }, { status: 400 });
    }

    const slots = await getAvailability({
      barbershopId: shop.id,
      barberId,
      serviceId,
      date,
    });
    return NextResponse.json({ slots });
  } catch (error) {
    return handleApiError(error);
  }
}
