import { NextResponse } from "next/server";

import { requestCarrierQuotes } from "@/lib/freight/carrier-integrations";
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

  const estimate = estimateShipment(parsed.data);
  const warpQuote = await requestWarpLtlQuote(parsed.data, estimate);
  const quoteConfidence = buildQuoteConfidence(
    estimate,
    warpQuote,
    hasValidRouting(parsed.data.originZip, parsed.data.destinationZip)
  );
  const carrierQuotes = await requestCarrierQuotes({
    input: parsed.data,
    estimate
  });

  return NextResponse.json({
    input: parsed.data,
    estimate: {
      ...estimate,
      quoteConfidence,
      costEstimateLow: warpQuote.priceUsd ?? estimate.costEstimateLow,
      costEstimateHigh: warpQuote.priceUsd ?? estimate.costEstimateHigh
    },
    warpQuote,
    carrierQuotes
  });
}
