import {
  lookupNmfcDensityClass,
  resolveCatalogItem,
  type NmfcCatalogItem
} from "@/lib/freight/nmfc-catalog";

export type FreightClassEstimate = {
  freightClass: number;
  source: "entered" | "density" | "nmfc";
  densitySub?: number;
  densitySubLabel?: string;
  catalogItem?: NmfcCatalogItem;
  suggestedFreightClass?: number;
};

export function lookupDensityFreightClass(density: number) {
  return lookupNmfcDensityClass(density).freightClass;
}

export function estimateFreightClass({
  commodityCatalogId,
  commodityName,
  nmfcCode,
  density,
  enteredFreightClass
}: {
  commodityCatalogId?: string;
  commodityName: string;
  nmfcCode?: string;
  density: number;
  enteredFreightClass?: number;
}): FreightClassEstimate {
  if (enteredFreightClass) {
    return { freightClass: enteredFreightClass, source: "entered" };
  }

  const catalogItem = resolveCatalogItem({ commodityCatalogId, nmfcCode, commodityName });
  const densityResult = lookupNmfcDensityClass(density);

  if (catalogItem?.densityBased) {
    return {
      freightClass: densityResult.freightClass,
      source: "density",
      densitySub: densityResult.sub,
      densitySubLabel: densityResult.label,
      catalogItem,
      suggestedFreightClass: densityResult.freightClass
    };
  }

  if (catalogItem) {
    return {
      freightClass: catalogItem.defaultFreightClass,
      source: "nmfc",
      catalogItem,
      suggestedFreightClass: catalogItem.defaultFreightClass
    };
  }

  return {
    freightClass: densityResult.freightClass,
    source: "density",
    densitySub: densityResult.sub,
    densitySubLabel: densityResult.label,
    suggestedFreightClass: densityResult.freightClass
  };
}
