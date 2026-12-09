import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { serviceSchema } from "@/lib/validations";
import { addService } from "@/server/services/barbershopService";

export async function POST(request: Request, ctx: RouteContext<"/api/barbershops/[id]/services">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    const input = serviceSchema.parse(await parseJsonBody(request));
    const service = await addService(id, user, input);
    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
