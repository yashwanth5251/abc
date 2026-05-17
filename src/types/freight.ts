export type PalletType = "STANDARD_48X40" | "CUSTOM";

export type FreightEstimatorInput = {
  commodityName: string;
  commodityCategory: string;
  nmfcCode?: string;
  freightClass?: number;
  totalUnits: number;
  unitsPerBox: number;
  boxLength: number;
  boxWidth: number;
  boxHeight: number;
  boxWeight: number;
  palletType: PalletType;
  palletLength: number;
  palletWidth: number;
  palletWeight: number;
  maxPalletHeight: number;
  overhangAllowance: number;
  stackable: boolean;
  hazmat: boolean;
  fragile: boolean;
};

export type BoxPlacement = {
  id: number;
  x: number;
  y: number;
  width: number;
  length: number;
  rotated: boolean;
  layer: number;
  palletIndex: number;
};

export type PalletLayerLayout = {
  boxesPerLayer: number;
  boxesPerRow: number;
  rowsPerLayer: number;
  footprintLength: number;
  footprintWidth: number;
  overhangLength: number;
  overhangWidth: number;
  placements: BoxPlacement[];
};

export type PalletPlan = {
  totalBoxes: number;
  boxesPerLayer: number;
  boxesPerRow: number;
  rowsRequired: number;
  rowsPerLayer: number;
  layersPerPallet: number;
  palletsRequired: number;
  palletizedLength: number;
  palletizedWidth: number;
  palletizedHeight: number;
  overhangLength: number;
  overhangWidth: number;
  placements: BoxPlacement[];
};

export type FreightEstimate = PalletPlan & {
  productWeight: number;
  palletWeightTotal: number;
  totalWeight: number;
  cubicFeet: number;
  density: number;
  estimatedFreightClass: number;
  classSource: "commodity" | "density" | "entered";
  readinessScore: number;
  quoteConfidence: number;
  costEstimateLow: number;
  costEstimateHigh: number;
  recommendations: string[];
};
