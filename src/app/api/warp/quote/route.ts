import { NextResponse } from "next/server";

import { estimateShipment } from "@/lib/freight/estimator";
import { buildQuoteConfidence, hasValidRouting } from "@/lib/freight/quote-confidence";
import { requestWarpLtlQuote } from "@/lib/freight/warp-client";
import { shipmentInputSchema } from "@/lib/validations/shipment";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = shipmentInputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 });
  }

  const input = parsed.data;
  const estimate = estimateShipment(input);
  const warpQuote = await requestWarpLtlQuote(input, estimate);
  const routingComplete = hasValidRouting(input.originZip, input.destinationZip);
  const quoteConfidence = buildQuoteConfidence(estimate, warpQuote, routingComplete);

  return NextResponse.json({
    input,
    estimate: {
      ...estimate,
      quoteConfidence,
      costEstimateLow: warpQuote.status === "success" && warpQuote.priceUsd ? warpQuote.priceUsd : estimate.costEstimateLow,
      costEstimateHigh: warpQuote.status === "success" && warpQuote.priceUsd ? warpQuote.priceUsd : estimate.costEstimateHigh
    },
    warpQuote,
    quoteConfidence
  });
}
