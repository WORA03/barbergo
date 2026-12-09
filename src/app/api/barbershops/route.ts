import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, jsonError, parseJsonBody, unauthorized } from "@/lib/api";
import { barbershopSchema } from "@/lib/validations";
import { createBarbershop, listBarbershops } from "@/server/services/barbershopService";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get("lat");
    const lng = searchParams.get("lng");
    const shops = await listBarbershops({
      q: searchParams.get("q") ?? undefined,
      city: searchParams.get("city") ?? undefined,
      serviceId: searchParams.get("serviceId") ?? undefined,
      lat: lat ? Number(lat) : undefined,
      lng: lng ? Number(lng) : undefined,
      radiusKm: searchParams.get("radiusKm") ? Number(searchParams.get("radiusKm")) : undefined,
    });
    return NextResponse.json({ barbershops: shops });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const input = barbershopSchema.parse(await parseJsonBody(request));
    const shop = await createBarbershop(user.id, input);
    return NextResponse.json({ barbershop: shop }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
