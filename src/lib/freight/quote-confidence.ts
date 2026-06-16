import type { FreightEstimate, LiveQuoteResult } from "@/types/freight";

export function hasValidOrigin(originZip: string): boolean {
  return /^\d{5}$/.test(originZip);
}

export function hasValidRouting(originZip: string, destinationZip?: string): boolean {
  return hasValidOrigin(originZip) && /^\d{5}$/.test(destinationZip ?? "");
}

export function buildQuoteConfidence(
  estimate: Pick<FreightEstimate, "readinessScore" | "classSource" | "quoteConfidence">,
  liveQuote: LiveQuoteResult | null,
  routingComplete: boolean
): number {
  if (liveQuote?.status === "success") {
    return Math.max(88, Math.min(96, estimate.readinessScore - (estimate.classSource === "density" ? 2 : 0)));
  }

  if (routingComplete && liveQuote?.status === "error") {
    return Math.max(52, Math.min(estimate.readinessScore - 12, 74));
  }

  if (!routingComplete) {
    return Math.max(50, Math.min(estimate.quoteConfidence - 8, 78));
  }

  return estimate.quoteConfidence;
}

export function quoteConfidenceLabel(confidence: number, liveQuote: LiveQuoteResult | null): string {
  if (liveQuote?.status === "success") {
    return "Quote based on lane, weight, class, and accessorials";
  }

  if (confidence >= 85) {
    return "Estimate ready for review";
  }

  return "Add routing details for a full quote";
}
