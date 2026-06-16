import type { FreightEstimate } from "@/types/freight";

export function createEmptyEstimate(): FreightEstimate {
  return {
    totalBoxes: 0,
    boxesPerLayer: 0,
    boxesPerRow: 0,
    rowsRequired: 0,
    rowsPerLayer: 0,
    layersPerPallet: 0,
    palletsRequired: 0,
    palletizedLength: 48,
    palletizedWidth: 40,
    palletizedHeight: 0,
    overhangLength: 0,
    overhangWidth: 0,
    pallets: [],
    placements: [],
    productWeight: 0,
    palletWeightTotal: 0,
    totalWeight: 0,
    cubicFeet: 0,
    density: 0,
    estimatedFreightClass: 0,
    classSource: "density",
    readinessScore: 0,
    quoteConfidence: 50,
    costEstimateLow: 0,
    costEstimateHigh: 0,
    recommendations: ["Enter shipment details to calculate pallet plan and weight."]
  };
}
