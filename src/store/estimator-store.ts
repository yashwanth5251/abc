import { create } from "zustand";

import { estimateShipment } from "@/lib/freight/estimator";
import { defaultAccessorials } from "@/lib/freight/accessorials";
import type { FreightEstimate, FreightEstimatorInput, WarpQuoteResult } from "@/types/freight";

function defaultPickupDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 3);
  return date.toISOString().slice(0, 10);
}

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
  fragile: false,
  originZip: "90001",
  destinationZip: "60601",
  pickupDate: defaultPickupDate(),
  accessorials: defaultAccessorials
};

type WarpQuotePayload = {
  input: FreightEstimatorInput;
  estimate: FreightEstimate;
};

type EstimatorStore = {
  input: FreightEstimatorInput;
  estimate: FreightEstimate;
  warpQuote: WarpQuoteResult | null;
  warpQuoteStatus: "idle" | "loading" | "success" | "error";
  setInput: (input: FreightEstimatorInput) => void;
  resetExample: () => void;
  refreshWarpQuote: (
    payload: WarpQuotePayload | null,
    status?: EstimatorStore["warpQuoteStatus"],
    requestId?: number
  ) => Promise<void>;
};

let latestWarpRequestId = 0;

export const useEstimatorStore = create<EstimatorStore>((set, get) => ({
  input: defaultShipmentInput,
  estimate: estimateShipment(defaultShipmentInput),
  warpQuote: null,
  warpQuoteStatus: "idle",
  setInput: (input) =>
    set({
      input,
      estimate: estimateShipment(input)
    }),
  resetExample: () =>
    set({
      input: defaultShipmentInput,
      estimate: estimateShipment(defaultShipmentInput),
      warpQuote: null,
      warpQuoteStatus: "idle"
    }),
  refreshWarpQuote: async (payload, status, requestId) => {
    if (!payload) {
      set({ warpQuote: null, warpQuoteStatus: status ?? "idle" });
      return;
    }

    const activeRequestId = requestId ?? ++latestWarpRequestId;
    latestWarpRequestId = activeRequestId;

    const currentQuote = get().warpQuote;
    if (currentQuote?.status !== "success") {
      set({ warpQuoteStatus: "loading" });
    }

    try {
      const response = await fetch("/api/warp/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload.input)
      });

      if (activeRequestId !== latestWarpRequestId) {
        return;
      }

      if (!response.ok) {
        set({
          warpQuote: {
            status: "error",
            source: "warp",
            message: "Unable to fetch a live Warp quote."
          },
          warpQuoteStatus: "error"
        });
        return;
      }

      const data = (await response.json()) as {
        estimate: FreightEstimate;
        warpQuote: WarpQuoteResult;
      };

      if (activeRequestId !== latestWarpRequestId) {
        return;
      }

      set({
        warpQuote: data.warpQuote,
        warpQuoteStatus: data.warpQuote.status === "success" ? "success" : "error"
      });
    } catch {
      if (activeRequestId !== latestWarpRequestId) {
        return;
      }

      set({
        warpQuote: {
          status: "error",
          source: "warp",
          message: "Unable to reach the Warp quote service."
        },
        warpQuoteStatus: "error"
      });
    }
  }
}));
