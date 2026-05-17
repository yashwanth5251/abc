import { create } from "zustand";

import { estimateShipment } from "@/lib/freight/estimator";
import type { FreightEstimate, FreightEstimatorInput } from "@/types/freight";

export const defaultShipmentInput: FreightEstimatorInput = {
  commodityName: "Tumblers",
  commodityCategory: "Housewares",
  nmfcCode: "156600",
  freightClass: undefined,
  totalUnits: 500,
  unitsPerBox: 50,
  boxLength: 24,
  boxWidth: 16,
  boxHeight: 16,
  boxWeight: 38,
  palletType: "STANDARD_48X40",
  palletLength: 48,
  palletWidth: 40,
  palletWeight: 20,
  maxPalletHeight: 96,
  overhangAllowance: 3,
  stackable: true,
  hazmat: false,
  fragile: false
};

type EstimatorStore = {
  input: FreightEstimatorInput;
  estimate: FreightEstimate;
  setInput: (input: FreightEstimatorInput) => void;
  resetExample: () => void;
};

export const useEstimatorStore = create<EstimatorStore>((set) => ({
  input: defaultShipmentInput,
  estimate: estimateShipment(defaultShipmentInput),
  setInput: (input) =>
    set({
      input,
      estimate: estimateShipment(input)
    }),
  resetExample: () =>
    set({
      input: defaultShipmentInput,
      estimate: estimateShipment(defaultShipmentInput)
    })
}));
