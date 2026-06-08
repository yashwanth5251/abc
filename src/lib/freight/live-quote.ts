import { estimateLtlLinehaul } from "@/lib/freight/ltl-rate-engine";
import type { FreightEstimate, FreightEstimatorInput, LiveQuoteResult } from "@/types/freight";

export async function requestLiveQuote(
  input: FreightEstimatorInput,
  estimate: FreightEstimate
): Promise<LiveQuoteResult> {
  if (!/^\d{5}$/.test(input.originZip) || !/^\d{5}$/.test(input.destinationZip)) {
    return {
      status: "error",
      message: "Enter valid 5-digit origin and destination ZIP codes to calculate a quote."
    };
  }

  const rating = estimateLtlLinehaul({
    originZip: input.originZip,
    destinationZip: input.destinationZip,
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
