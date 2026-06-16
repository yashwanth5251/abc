import { NextResponse } from "next/server";
import { z } from "zod";

import { buildPackingAdvice } from "@/lib/packing-advisor/advise";
import { formatProductDimensions } from "@/lib/packing-advisor/box-engine";

const requestSchema = z.object({
  message: z.string().min(3).max(2000)
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a product description or link." }, { status: 400 });
  }

  const advice = await buildPackingAdvice(parsed.data.message);

  if (!advice) {
    return NextResponse.json({
      reply:
        "I couldn't parse that product yet. Try a format like:\n\n• 20 oz tumbler, product size 6.6\" H x 3.5\" W\n• Insulated tumbler 20oz\n• https://www.imprintid.com/product/.../sku",
      suggestion: null
    });
  }

  const { product, recommendation } = advice;
  const dims = formatProductDimensions(product);

  return NextResponse.json({
    reply: advice.message.replace(/\*\*/g, ""),
    suggestion: {
      productName: product.name,
      productDimensions: dims,
      unitsPerBox: recommendation.unitsPerBox,
      boxLengthIn: recommendation.boxLengthIn,
      boxWidthIn: recommendation.boxWidthIn,
      boxHeightIn: recommendation.boxHeightIn,
      boxWeightLbs: recommendation.boxWeightLbs,
      unitWeightLbs: recommendation.unitWeightLbs,
      layout: recommendation.layout,
      confidence: recommendation.confidence,
      notes: product.notes
    }
  });
}
