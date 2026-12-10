import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { dateFilterSchema, slotGenerateSchema, slotStatusFilterSchema } from "@/lib/validations";
import { generateSlots, listSlots, setSlotStatus } from "@/server/services/barbershopService";

const slotStatusSchema = z.object({
  slotId: z.string().min(1),
  status: z.enum(["AVAILABLE", "BLOCKED"]),
});

export async function GET(request: Request, ctx: RouteContext<"/api/barbershops/[id]/slots">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    const { searchParams } = new URL(request.url);
    const slots = await listSlots(id, user, {
      date: dateFilterSchema.parse(searchParams.get("date") ?? undefined),
      status: slotStatusFilterSchema.parse(searchParams.get("status") ?? undefined),
    });
    return NextResponse.json({ slots });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request, ctx: RouteContext<"/api/barbershops/[id]/slots">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    const input = slotGenerateSchema.parse(await parseJsonBody(request));
    const result = await generateSlots(id, user, input);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, ctx: RouteContext<"/api/barbershops/[id]/slots">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    void id;
    const input = slotStatusSchema.parse(await parseJsonBody(request));
    const slot = await setSlotStatus(input.slotId, user, input.status);
    return NextResponse.json({ slot });
  } catch (error) {
    return handleApiError(error);
  }
}
