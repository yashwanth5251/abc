import { estimateLtlLinehaul } from "@/lib/freight/ltl-rate-engine";
import type { FreightEstimate, FreightEstimatorInput, LiveQuoteResult } from "@/types/freight";

export async function requestLiveQuote(
  input: FreightEstimatorInput,
  estimate: FreightEstimate
): Promise<LiveQuoteResult> {
  if (!/^\d{5}$/.test(input.originZip)) {
    return {
      status: "error",
      message: "Enter a valid 5-digit ship-from ZIP code to calculate a quote."
    };
  }

  if (!/^\d{5}$/.test(input.destinationZip ?? "")) {
    return {
      status: "error",
      message: "Linehaul quote requires a destination ZIP code."
    };
  }

  const rating = estimateLtlLinehaul({
    originZip: input.originZip,
    destinationZip: input.destinationZip as string,
    pickupDate: input.pickupDate,
    totalWeightLbs: estimate.totalWeight,
    freightClass: estimate.estimatedFreightClass,
    palletsRequired: estimate.palletsRequired,
    accessorials: input.accessorials
  });

  return {
    status: "success",
    priceUsd: rating.priceUsd,
    transitDays: rating.transitDays,
    pickupDate: input.pickupDate,
    deliveryDate: rating.deliveryDate,
    laneMiles: rating.laneMiles
  };
}
