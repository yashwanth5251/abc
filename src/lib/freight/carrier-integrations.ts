import type { FreightEstimate, FreightEstimatorInput } from "@/types/freight";

import { requestWarpLtlQuote } from "@/lib/freight/warp-client";

export type CarrierQuoteRequest = {
  input: FreightEstimatorInput;
  estimate: FreightEstimate;
};

export type CarrierQuoteResponse = {
  carrier: "Warp";
  status: "available" | "error";
  message: string;
  priceUsd?: number;
  transitDays?: number;
  quoteId?: string;
  bookingUrl?: string;
};

export async function requestCarrierQuotes(request: CarrierQuoteRequest): Promise<CarrierQuoteResponse[]> {
  const warpQuote = await requestWarpLtlQuote(request.input, request.estimate);

  if (warpQuote.status === "success") {
    return [
      {
        carrier: "Warp",
        status: "available",
        message: `Live all-inclusive LTL quote${warpQuote.transitDays ? ` · ${warpQuote.transitDays} transit days` : ""}.`,
        priceUsd: warpQuote.priceUsd,
        transitDays: warpQuote.transitDays,
        quoteId: warpQuote.quoteId,
        bookingUrl: warpQuote.bookingUrl
      }
    ];
  }

  return [
    {
      carrier: "Warp",
      status: "error",
      message: warpQuote.message ?? "Warp quote unavailable for this lane."
    }
  ];
}
