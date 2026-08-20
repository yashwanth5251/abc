import { create } from "zustand";

import { createEmptyEstimate } from "@/lib/freight/empty-estimate";
import { estimateShipment } from "@/lib/freight/estimator";
import { defaultAccessorials } from "@/lib/freight/accessorials";
import { requestLiveQuote } from "@/lib/freight/live-quote";
import { buildQuoteConfidence, hasValidRouting } from "@/lib/freight/quote-confidence";
import type { FreightEstimate, FreightEstimatorInput, LiveQuoteResult } from "@/types/freight";

function defaultPickupDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 3);
  return date.toISOString().slice(0, 10);
}

export const emptyShipmentInput: FreightEstimatorInput = {
  commodityCatalogId: undefined,
  commodityName: "",
  commodityCategory: "",
  nmfcCode: "",
  freightClass: undefined,
  totalUnits: 0,
  unitsPerBox: 0,
  boxLength: 0,
  boxWidth: 0,
  boxHeight: 0,
  boxWeight: 0,
  palletType: "STANDARD_48X40",
  palletLength: 48,
  palletWidth: 40,
  palletWeight: 20,
  maxPalletHeight: 90,
  overhangAllowance: 3,
  stackable: true,
  hazmat: false,
  fragile: false,
  originZip: "20109",
  destinationZip: "",
  pickupDate: defaultPickupDate(),
  accessorials: defaultAccessorials
};

/** @deprecated Use emptyShipmentInput for blank forms. */
export const defaultShipmentInput = emptyShipmentInput;

type LiveQuotePayload = {
  input: FreightEstimatorInput;
  estimate: FreightEstimate;
};

type EstimatorStore = {
  input: FreightEstimatorInput;
  estimate: FreightEstimate;
  liveQuote: LiveQuoteResult | null;
  liveQuoteStatus: "idle" | "loading" | "success" | "error";
  setInput: (input: FreightEstimatorInput) => void;
  resetForm: () => void;
  refreshLiveQuote: (
    payload: LiveQuotePayload | null,
    status?: EstimatorStore["liveQuoteStatus"],
    requestId?: number
  ) => Promise<void>;
};

let latestQuoteRequestId = 0;

export const useEstimatorStore = create<EstimatorStore>((set, get) => ({
  input: emptyShipmentInput,
  estimate: createEmptyEstimate(),
  liveQuote: null,
  liveQuoteStatus: "idle",
  setInput: (input) =>
    set({
      input,
      estimate: estimateShipment(input)
    }),
  resetForm: () =>
    set({
      input: emptyShipmentInput,
      estimate: createEmptyEstimate(),
      liveQuote: null,
      liveQuoteStatus: "idle"
    }),
  refreshLiveQuote: async (payload, status, requestId) => {
    if (!payload) {
      set({ liveQuote: null, liveQuoteStatus: status ?? "idle" });
      return;
    }

    const activeRequestId = requestId ?? ++latestQuoteRequestId;
    latestQuoteRequestId = activeRequestId;

    const currentQuote = get().liveQuote;
    if (currentQuote?.status !== "success") {
      set({ liveQuoteStatus: "loading" });
    }

    try {
      // Quote engine is pure math — run client-side so Vercel SPA works without API.
      const estimate = estimateShipment(payload.input);
      const liveQuote = await requestLiveQuote(payload.input, estimate);
      const routingComplete = hasValidRouting(payload.input.originZip, payload.input.destinationZip);
      const quoteConfidence = buildQuoteConfidence(estimate, liveQuote, routingComplete);

      if (activeRequestId !== latestQuoteRequestId) {
        return;
      }

      set({
        estimate: {
          ...estimate,
          quoteConfidence,
          costEstimateLow: liveQuote.priceUsd ?? estimate.costEstimateLow,
          costEstimateHigh: liveQuote.priceUsd ?? estimate.costEstimateHigh
        },
        liveQuote,
        liveQuoteStatus: liveQuote.status === "success" ? "success" : "error"
      });
    } catch {
      if (activeRequestId !== latestQuoteRequestId) {
        return;
      }

      set({
        liveQuote: {
          status: "error",
          message: "Unable to calculate quote right now."
        },
        liveQuoteStatus: "error"
      });
    }
  }
}));
