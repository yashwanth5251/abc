import type { AccessorialRequirements } from "@/types/freight";

import { estimateDeliveryDate, estimateLaneMiles, estimateTransitDays } from "@/lib/freight/lane-distance";

const MINIMUM_CHARGE = 185;
const HANDLING_FEE_PER_PALLET = 35;

function accessorialSurcharges(accessorials: AccessorialRequirements): number {
  let total = 0;

  if (accessorials.liftgatePickup) total += 75;
  if (accessorials.liftgateDelivery) total += 75;
  if (accessorials.residentialPickup) total += 65;
  if (accessorials.residentialDelivery) total += 65;
  if (accessorials.insidePickup) total += 100;
  if (accessorials.insideDelivery) total += 100;
  if (accessorials.limitedAccessPickup) total += 85;
  if (accessorials.limitedAccessDelivery) total += 85;
  if (accessorials.appointmentDelivery) total += 45;
  if (accessorials.notifyBeforeDelivery) total += 25;

  return total;
}

export function estimateLtlLinehaul(params: {
  originZip: string;
  destinationZip: string;
  pickupDate: string;
  totalWeightLbs: number;
  freightClass: number;
  palletsRequired: number;
  accessorials: AccessorialRequirements;
}): {
  priceUsd: number;
  transitDays: number;
  deliveryDate: string;
  laneMiles: number;
} {
  const miles = estimateLaneMiles(params.originZip, params.destinationZip);
  const cwt = params.totalWeightLbs / 100;
  const classFactor = (params.freightClass / 70) ** 0.8;
  const mileFactor = 12.08 + 10.91 * (miles / 1000);
  const linehaul = cwt * mileFactor * classFactor;
  const handling = params.palletsRequired * HANDLING_FEE_PER_PALLET;
  const accessorials = accessorialSurcharges(params.accessorials);
  const priceUsd = Math.round(Math.max(MINIMUM_CHARGE, linehaul + handling + accessorials) * 100) / 100;
  const transitDays = estimateTransitDays(miles);
  const deliveryDate = estimateDeliveryDate(params.pickupDate, transitDays);

  return {
    priceUsd,
    transitDays,
    deliveryDate,
    laneMiles: miles
  };
}
