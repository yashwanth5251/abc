import { NextResponse } from "next/server";

import { estimateShipment } from "@/lib/freight/estimator";
import { requestLiveQuote } from "@/lib/freight/live-quote";
import { buildQuoteConfidence, hasValidRouting } from "@/lib/freight/quote-confidence";
import { shipmentInputSchema } from "@/lib/validations/shipment";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = shipmentInputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 });
  }

  const input = parsed.data;
  const estimate = estimateShipment(input);
  const liveQuote = await requestLiveQuote(input, estimate);
  const routingComplete = hasValidRouting(input.originZip, input.destinationZip);
  const quoteConfidence = buildQuoteConfidence(estimate, liveQuote, routingComplete);

  return NextResponse.json({
    input,
    estimate: {
      ...estimate,
      quoteConfidence,
      costEstimateLow: liveQuote.priceUsd ?? estimate.costEstimateLow,
      costEstimateHigh: liveQuote.priceUsd ?? estimate.costEstimateHigh
    },
    liveQuote,
    quoteConfidence
  });
}
