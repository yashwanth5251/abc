"use client";

import { useEffect, useRef } from "react";

import { hasValidRouting } from "@/lib/freight/quote-confidence";
import { buildWarpQuoteKey } from "@/lib/freight/warp-quote-key";
import { useEstimatorStore } from "@/store/estimator-store";

export function useWarpQuoteSync() {
  const input = useEstimatorStore((state) => state.input);
  const estimate = useEstimatorStore((state) => state.estimate);
  const refreshWarpQuote = useEstimatorStore((state) => state.refreshWarpQuote);
  const requestIdRef = useRef(0);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightKeyRef = useRef<string | null>(null);

  const quoteKey = buildWarpQuoteKey(input, estimate);

  useEffect(() => {
    if (!hasValidRouting(input.originZip, input.destinationZip)) {
      lastFetchedKeyRef.current = null;
      inFlightKeyRef.current = null;
      refreshWarpQuote(null, "idle");
      return;
    }

    if (quoteKey === lastFetchedKeyRef.current || quoteKey === inFlightKeyRef.current) {
      return;
    }

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    inFlightKeyRef.current = quoteKey;

    const timer = window.setTimeout(async () => {
      const { input: latestInput, estimate: latestEstimate } = useEstimatorStore.getState();
      await refreshWarpQuote({ input: latestInput, estimate: latestEstimate }, undefined, requestId);

      if (inFlightKeyRef.current === quoteKey) {
        lastFetchedKeyRef.current = quoteKey;
        inFlightKeyRef.current = null;
      }
    }, 450);

    return () => {
      window.clearTimeout(timer);
      if (inFlightKeyRef.current === quoteKey) {
        inFlightKeyRef.current = null;
      }
    };
  }, [input.originZip, input.destinationZip, quoteKey, refreshWarpQuote]);
}
