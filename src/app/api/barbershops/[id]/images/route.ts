import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { imageSchema } from "@/lib/validations";
import { addBarbershopImage } from "@/server/services/barbershopService";

export async function POST(request: Request, ctx: RouteContext<"/api/barbershops/[id]/images">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    const input = imageSchema.parse(await parseJsonBody(request));
    const image = await addBarbershopImage(id, user, input);
    return NextResponse.json({ image }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
