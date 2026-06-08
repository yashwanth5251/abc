import { accessorialsToWarpPayload } from "@/lib/freight/accessorials";
import type { FreightEstimate, FreightEstimatorInput, WarpQuoteResult } from "@/types/freight";

const WARP_LTL_QUOTE_URL = "https://www.wearewarp.com/api/v1/ltl/quote";

type WarpLtlQuoteApiResponse = {
  quote_id?: string;
  lane_id?: string;
  price_usd?: number;
  transit_days?: number;
  pickup_date?: string;
  delivery_date?: string;
  expires_at?: string;
  quote_tier?: string;
  booking_url?: string;
  service?: {
    included_at_no_charge?: string[];
  };
  error?: string;
  code?: string;
};

function defaultPickupDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 3);
  return date.toISOString().slice(0, 10);
}

function buildWarpQuotePayload(input: FreightEstimatorInput, estimate: FreightEstimate) {
  const heaviestPallet = estimate.pallets.reduce(
    (max, pallet) => (pallet.weightLbs > max.weightLbs ? pallet : max),
    estimate.pallets[0] ?? {
      weightLbs: Math.ceil(estimate.totalWeight / Math.max(estimate.palletsRequired, 1)),
      palletizedHeight: estimate.palletizedHeight
    }
  );

  const weightPerPallet = Math.ceil(heaviestPallet.weightLbs);
  const heightIn = Math.ceil(heaviestPallet.palletizedHeight ?? estimate.palletizedHeight);

  return {
    origin_zip: input.originZip,
    destination_zip: input.destinationZip,
    pickup_date: input.pickupDate || defaultPickupDate(),
    pallets: estimate.palletsRequired,
    weight_lbs_per_pallet: weightPerPallet,
    commodity: input.commodityName || "general freight",
    length_in: Math.ceil(estimate.palletizedLength),
    width_in: Math.ceil(estimate.palletizedWidth),
    height_in: heightIn,
    freight_class: estimate.estimatedFreightClass,
    stackable: input.stackable,
    hazmat: input.hazmat,
    ...accessorialsToWarpPayload(input.accessorials)
  };
}

export async function requestWarpLtlQuote(
  input: FreightEstimatorInput,
  estimate: FreightEstimate
): Promise<WarpQuoteResult> {
  if (!/^\d{5}$/.test(input.originZip) || !/^\d{5}$/.test(input.destinationZip)) {
    return {
      status: "error",
      source: "warp",
      message: "Enter valid 5-digit origin and destination ZIP codes for a live Warp quote."
    };
  }

  try {
    const response = await fetch(WARP_LTL_QUOTE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(buildWarpQuotePayload(input, estimate)),
      next: { revalidate: 0 }
    });

    const payload = (await response.json()) as WarpLtlQuoteApiResponse;

    if (!response.ok || payload.error) {
      return {
        status: "error",
        source: "warp",
        message: payload.error ?? "Warp could not return a live quote for this lane."
      };
    }

    if (typeof payload.price_usd !== "number") {
      return {
        status: "error",
        source: "warp",
        message: "Warp returned an incomplete quote response."
      };
    }

    return {
      status: "success",
      source: "warp",
      quoteId: payload.quote_id,
      priceUsd: payload.price_usd,
      transitDays: payload.transit_days,
      pickupDate: payload.pickup_date,
      deliveryDate: payload.delivery_date,
      expiresAt: payload.expires_at,
      quoteTier: payload.quote_tier,
      bookingUrl: payload.booking_url,
      includedAccessorials: payload.service?.included_at_no_charge,
      laneId: payload.lane_id
    };
  } catch {
    return {
      status: "error",
      source: "warp",
      message: "Unable to reach the Warp LTL quote API."
    };
  }
}
