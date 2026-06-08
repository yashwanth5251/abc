import type { FreightEstimate, WarpQuoteResult } from "@/types/freight";

export function hasValidRouting(originZip: string, destinationZip: string): boolean {
  return /^\d{5}$/.test(originZip) && /^\d{5}$/.test(destinationZip);
}

export function buildQuoteConfidence(
  estimate: Pick<FreightEstimate, "readinessScore" | "classSource" | "quoteConfidence">,
  warpQuote: WarpQuoteResult | null,
  routingComplete: boolean
): number {
  if (warpQuote?.status === "success") {
    if (warpQuote.quoteTier === "firm") {
      return 96;
    }

    return 90;
  }

  if (routingComplete && warpQuote?.status === "error") {
    return Math.max(52, Math.min(estimate.readinessScore - 12, 74));
  }

  if (!routingComplete) {
    return Math.max(50, Math.min(estimate.quoteConfidence - 8, 78));
  }

  return estimate.quoteConfidence;
}

export function quoteConfidenceLabel(confidence: number, warpQuote: WarpQuoteResult | null): string {
  if (warpQuote?.status === "success" && warpQuote.quoteTier === "firm") {
    return "Live Warp firm quote";
  }

  if (warpQuote?.status === "success") {
    return "Live Warp quote";
  }

  if (confidence >= 85) {
    return "Estimate ready for review";
  }

  return "Needs routing or shipment details";
}
