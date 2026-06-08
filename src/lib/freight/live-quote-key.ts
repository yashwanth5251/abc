import type { FreightEstimate, FreightEstimatorInput } from "@/types/freight";

/** Stable key for live quote requests — excludes quote-derived estimate fields. */
export function buildLiveQuoteKey(input: FreightEstimatorInput, estimate: FreightEstimate): string {
  return JSON.stringify({
    originZip: input.originZip,
    destinationZip: input.destinationZip,
    pickupDate: input.pickupDate,
    accessorials: input.accessorials,
    commodityCatalogId: input.commodityCatalogId,
    commodityName: input.commodityName,
    freightClass: input.freightClass,
    totalUnits: input.totalUnits,
    unitsPerBox: input.unitsPerBox,
    boxLength: input.boxLength,
    boxWidth: input.boxWidth,
    boxHeight: input.boxHeight,
    boxWeight: input.boxWeight,
    palletLength: input.palletLength,
    palletWidth: input.palletWidth,
    palletWeight: input.palletWeight,
    maxPalletHeight: input.maxPalletHeight,
    overhangAllowance: input.overhangAllowance,
    stackable: input.stackable,
    hazmat: input.hazmat,
    palletsRequired: estimate.palletsRequired,
    estimatedFreightClass: estimate.estimatedFreightClass,
    palletizedLength: estimate.palletizedLength,
    palletizedWidth: estimate.palletizedWidth,
    palletizedHeight: estimate.palletizedHeight,
    totalWeight: estimate.totalWeight,
    pallets: estimate.pallets.map((pallet) => ({
      boxCount: pallet.boxCount,
      height: pallet.palletizedHeight,
      weight: pallet.weightLbs
    }))
  });
}
