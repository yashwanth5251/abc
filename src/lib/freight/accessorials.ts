import type { AccessorialRequirements } from "@/types/freight";

export const defaultAccessorials: AccessorialRequirements = {
  liftgatePickup: false,
  liftgateDelivery: false,
  residentialPickup: false,
  residentialDelivery: false,
  insidePickup: false,
  insideDelivery: false,
  limitedAccessPickup: false,
  limitedAccessDelivery: false,
  appointmentDelivery: false,
  notifyBeforeDelivery: false
};

export const accessorialOptions: Array<{
  key: keyof AccessorialRequirements;
  label: string;
  description: string;
}> = [
  {
    key: "liftgatePickup",
    label: "Liftgate pickup",
    description: "Hydraulic lift at origin for dock-less pickup."
  },
  {
    key: "liftgateDelivery",
    label: "Liftgate delivery",
    description: "Hydraulic lift at destination for dock-less delivery."
  },
  {
    key: "residentialPickup",
    label: "Residential pickup",
    description: "Pickup at a residential or non-commercial address."
  },
  {
    key: "residentialDelivery",
    label: "Residential delivery",
    description: "Delivery to a residential or non-commercial address."
  },
  {
    key: "insidePickup",
    label: "Inside pickup",
    description: "Driver picks up freight inside the building."
  },
  {
    key: "insideDelivery",
    label: "Inside delivery",
    description: "Driver delivers freight inside the building."
  },
  {
    key: "limitedAccessPickup",
    label: "Limited access pickup",
    description: "Construction site, farm, school, or restricted pickup location."
  },
  {
    key: "limitedAccessDelivery",
    label: "Limited access delivery",
    description: "Construction site, farm, school, or restricted delivery location."
  },
  {
    key: "appointmentDelivery",
    label: "Delivery appointment",
    description: "Schedule a specific delivery appointment window."
  },
  {
    key: "notifyBeforeDelivery",
    label: "Notify before delivery",
    description: "Carrier calls ahead before arriving at destination."
  }
];

export function listSelectedAccessorials(accessorials: AccessorialRequirements): string[] {
  return accessorialOptions.filter((option) => accessorials[option.key]).map((option) => option.label);
}

export function accessorialsToWarpPayload(accessorials: AccessorialRequirements): Record<string, boolean> {
  return {
    liftgate_pickup: accessorials.liftgatePickup,
    liftgate_delivery: accessorials.liftgateDelivery,
    residential_pickup: accessorials.residentialPickup,
    residential_delivery: accessorials.residentialDelivery,
    inside_pickup: accessorials.insidePickup,
    inside_delivery: accessorials.insideDelivery,
    limited_access_pickup: accessorials.limitedAccessPickup,
    limited_access_delivery: accessorials.limitedAccessDelivery,
    appointment_delivery: accessorials.appointmentDelivery,
    notify_before_delivery: accessorials.notifyBeforeDelivery
  };
}
