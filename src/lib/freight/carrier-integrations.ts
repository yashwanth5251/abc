import type { FreightEstimate, FreightEstimatorInput } from "@/types/freight";

import { requestLiveQuote } from "@/lib/freight/live-quote";

export type CarrierQuoteRequest = {
  input: FreightEstimatorInput;
  estimate: FreightEstimate;
};

export type CarrierQuoteResponse = {
  carrier: "LTL Network";
  status: "available" | "error";
  message: string;
  priceUsd?: number;
  transitDays?: number;
};

export async function requestCarrierQuotes(request: CarrierQuoteRequest): Promise<CarrierQuoteResponse[]> {
  const liveQuote = await requestLiveQuote(request.input, request.estimate);

  if (liveQuote.status === "success") {
    return [
      {
        carrier: "LTL Network",
        status: "available",
        message: `Linehaul quote${liveQuote.transitDays ? ` · ${liveQuote.transitDays} transit days` : ""}.`,
        priceUsd: liveQuote.priceUsd,
        transitDays: liveQuote.transitDays
      }
    ];
  }

  return [
    {
      carrier: "LTL Network",
      status: "error",
      message: liveQuote.message ?? "Quote unavailable for this lane."
    }
  ];
}
