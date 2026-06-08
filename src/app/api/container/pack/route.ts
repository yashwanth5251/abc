import { NextResponse } from "next/server";
import { z } from "zod";

import { packContainer } from "@/lib/container/packing-engine";

const boxSchema = z.object({
  id: z.string(),
  name: z.string(),
  sku: z.string().optional(),
  length: z.coerce.number().positive(),
  width: z.coerce.number().positive(),
  height: z.coerce.number().positive(),
  weight: z.coerce.number().nonnegative(),
  quantityReady: z.coerce.number().int().nonnegative()
});

const requestSchema = z.object({
  container: z.object({
    length: z.coerce.number().positive(),
    width: z.coerce.number().positive(),
    height: z.coerce.number().positive(),
    label: z.string().optional()
  }),
  boxes: z.array(boxSchema).min(1)
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 });
  }

  const plan = packContainer(parsed.data.container, parsed.data.boxes);
  return NextResponse.json({ plan });
}
