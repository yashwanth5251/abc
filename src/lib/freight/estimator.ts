import { estimatePlaceholderCost } from "@/lib/freight/cost-estimator";
import { calculateDensity, inchesToCubicFeet } from "@/lib/freight/density";
import { estimateFreightClass } from "@/lib/freight/freight-class";
import { calculatePalletPlan } from "@/lib/freight/pallet";
import type { FreightEstimate, FreightEstimatorInput } from "@/types/freight";

function calculateReadinessScore(input: FreightEstimatorInput, density: number) {
  let score = 92;

  if (input.hazmat) score -= 14;
  if (input.fragile) score -= 8;
  if (!input.stackable) score -= 7;
  if (!input.nmfcCode && !input.freightClass) score -= 5;
  if (density < 4) score -= 6;

  return Math.max(45, Math.min(99, score));
}

function buildRecommendations(
  input: FreightEstimatorInput,
  estimate: Pick<FreightEstimate, "density" | "palletsRequired" | "layersPerPallet" | "boxesPerLayer" | "overhangLength" | "overhangWidth">
) {
  const recommendations = [
    `Use ${estimate.boxesPerLayer} cartons per pallet layer for the current carton footprint.`,
    `Book as ${estimate.palletsRequired} pallet position${estimate.palletsRequired === 1 ? "" : "s"} with class confirmation before tendering.`
  ];

  if (input.fragile) {
    recommendations.push("Add fragile labels and consider limiting stack height to reduce crush risk.");
  }

  if (input.hazmat) {
    recommendations.push("Hazmat shipment: validate UN number, packaging group, and carrier acceptance rules.");
  }

  if (estimate.density < 6) {
    recommendations.push("Low density may increase class; compare carton nesting or case pack options.");
  }

  if (estimate.layersPerPallet > 4) {
    recommendations.push("Confirm stretch wrap and corner board requirements for taller stacks.");
  }

  if (estimate.overhangLength > 0 || estimate.overhangWidth > 0) {
    recommendations.push(
      `Overhang used: ${estimate.overhangLength.toFixed(1)} in length and ${estimate.overhangWidth.toFixed(1)} in width. Confirm carrier and pallet safety limits.`
    );
  }

  return recommendations;
}

function buildPalletDimensionRecommendations(pallets: FreightEstimate["pallets"]) {
  if (pallets.length <= 1) {
    return [];
  }

  const heights = new Set(pallets.map((pallet) => pallet.palletizedHeight));
  if (heights.size === 1) {
    return [];
  }

  return [
    ...pallets.map(
      (pallet) =>
        `Pallet ${pallet.palletIndex}: ${pallet.boxCount} cartons, ${pallet.layers} layer${pallet.layers === 1 ? "" : "s"}, ${pallet.palletizedLength} x ${pallet.palletizedWidth} x ${pallet.palletizedHeight} in`
    ),
    "Quote each pallet position separately when heights differ."
  ];
}

function appendPalletRecommendations(recommendations: string[], estimate: FreightEstimate) {
  return [...recommendations, ...buildPalletDimensionRecommendations(estimate.pallets)];
}

export function estimateShipment(input: FreightEstimatorInput): FreightEstimate {
  const palletPlan = calculatePalletPlan(input);
  const productWeight = palletPlan.totalBoxes * input.boxWeight;
  const palletWeightTotal = palletPlan.palletsRequired * input.palletWeight;
  const totalWeight = productWeight + palletWeightTotal;
  const cubicFeet = palletPlan.pallets.reduce(
    (total, pallet) =>
      total + inchesToCubicFeet(pallet.palletizedLength, pallet.palletizedWidth, pallet.palletizedHeight),
    0
  );
  const density = calculateDensity(totalWeight, cubicFeet);
  const classEstimate = estimateFreightClass({
    commodityCatalogId: input.commodityCatalogId,
    commodityName: input.commodityName,
    nmfcCode: input.nmfcCode,
    density,
    enteredFreightClass: input.freightClass
  });
  const readinessScore = calculateReadinessScore(input, density);
  const quoteConfidence = Math.max(50, Math.min(96, readinessScore - (classEstimate.source === "density" ? 6 : 0)));
  const costEstimate = estimatePlaceholderCost(totalWeight, classEstimate.freightClass, palletPlan.palletsRequired);

  const estimate: FreightEstimate = {
    ...palletPlan,
    productWeight,
    palletWeightTotal,
    totalWeight,
    cubicFeet,
    density,
    estimatedFreightClass: classEstimate.freightClass,
    classSource: classEstimate.source,
    nmfcDensitySub: classEstimate.densitySub,
    suggestedFreightClass: classEstimate.suggestedFreightClass,
    readinessScore,
    quoteConfidence,
    costEstimateLow: costEstimate.low,
    costEstimateHigh: costEstimate.high,
    recommendations: []
  };

  return {
    ...estimate,
    recommendations: appendPalletRecommendations(
      [
        ...buildRecommendations(input, estimate),
        ...(input.nmfcCode && estimate.nmfcDensitySub
          ? [
              `NMFC ${input.nmfcCode} rated at density sub ${estimate.nmfcDensitySub} → class ${estimate.estimatedFreightClass}.`
            ]
          : [])
      ],
      estimate
    )
  };
}
