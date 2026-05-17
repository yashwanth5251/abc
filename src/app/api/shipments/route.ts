import { NextResponse } from "next/server";

import { estimateShipment } from "@/lib/freight/estimator";
import { prisma } from "@/lib/prisma";
import { shipmentInputSchema } from "@/lib/validations/shipment";

export async function GET() {
  const shipments = await prisma.shipment.findMany({
    orderBy: { createdAt: "desc" },
    take: 25
  });

  return NextResponse.json({ shipments });
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = shipmentInputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 });
  }

  const input = parsed.data;
  const estimate = estimateShipment(input);
  const shipment = await prisma.shipment.create({
    data: {
      commodityName: input.commodityName,
      commodityCategory: input.commodityCategory,
      nmfcCode: input.nmfcCode,
      enteredFreightClass: input.freightClass,
      calculatedFreightClass: estimate.estimatedFreightClass,
      totalUnits: input.totalUnits,
      unitsPerBox: input.unitsPerBox,
      totalBoxes: estimate.totalBoxes,
      boxLengthIn: input.boxLength,
      boxWidthIn: input.boxWidth,
      boxHeightIn: input.boxHeight,
      boxWeightLbs: input.boxWeight,
      palletLengthIn: input.palletLength,
      palletWidthIn: input.palletWidth,
      palletWeightLbs: input.palletWeight,
      overhangAllowanceIn: input.overhangAllowance,
      palletsRequired: estimate.palletsRequired,
      boxesPerLayer: estimate.boxesPerLayer,
      layersPerPallet: estimate.layersPerPallet,
      totalWeightLbs: estimate.totalWeight,
      productWeightLbs: estimate.productWeight,
      densityLbsPerCubicFt: estimate.density,
      palletizedLengthIn: estimate.palletizedLength,
      palletizedWidthIn: estimate.palletizedWidth,
      palletizedHeightIn: estimate.palletizedHeight,
      overhangLengthIn: estimate.overhangLength,
      overhangWidthIn: estimate.overhangWidth,
      stackable: input.stackable,
      hazmat: input.hazmat,
      fragile: input.fragile,
      quoteConfidence: estimate.quoteConfidence,
      costEstimateLow: estimate.costEstimateLow,
      costEstimateHigh: estimate.costEstimateHigh
    }
  });

  return NextResponse.json({ shipment, estimate }, { status: 201 });
}
