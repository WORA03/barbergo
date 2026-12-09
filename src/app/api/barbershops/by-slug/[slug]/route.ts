import { NextResponse } from "next/server";
import { getBarbershopBySlug } from "@/server/services/barbershopService";
import { handleApiError, notFound } from "@/lib/api";

export async function GET(_request: Request, ctx: RouteContext<"/api/barbershops/by-slug/[slug]">) {
  try {
    const { slug } = await ctx.params;
    const shop = await getBarbershopBySlug(slug);
    if (!shop) return notFound("Barbería no encontrada.");
    return NextResponse.json({ barbershop: shop });
  } catch (error) {
    return handleApiError(error);
  }
}
