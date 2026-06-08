export type PalletType = "STANDARD_48X40" | "CUSTOM";

export type AccessorialRequirements = {
  liftgatePickup: boolean;
  liftgateDelivery: boolean;
  residentialPickup: boolean;
  residentialDelivery: boolean;
  insidePickup: boolean;
  insideDelivery: boolean;
  limitedAccessPickup: boolean;
  limitedAccessDelivery: boolean;
  appointmentDelivery: boolean;
  notifyBeforeDelivery: boolean;
};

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
  originZip: string;
  destinationZip: string;
  pickupDate: string;
  accessorials: AccessorialRequirements;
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

export type PalletSummary = {
  palletIndex: number;
  boxCount: number;
  layers: number;
  palletizedLength: number;
  palletizedWidth: number;
  palletizedHeight: number;
  overhangLength: number;
  overhangWidth: number;
  weightLbs: number;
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
  pallets: PalletSummary[];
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

export type WarpQuoteResult = {
  status: "success" | "error";
  quoteId?: string;
  priceUsd?: number;
  transitDays?: number;
  pickupDate?: string;
  deliveryDate?: string;
  expiresAt?: string;
  quoteTier?: string;
  bookingUrl?: string;
  includedAccessorials?: string[];
  laneId?: string;
  message?: string;
  source: "warp";
};
