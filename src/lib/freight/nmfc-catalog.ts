import catalogData from "@/data/nmfc-commodity-catalog.json";

export type NmfcCatalogItem = {
  id: string;
  name: string;
  category: string;
  nmfcCode: string;
  nmfcItems?: string[];
  defaultFreightClass: number;
  densityBased: boolean;
  notes?: string;
};

export type NmfcDensitySub = {
  sub: number;
  minDensity: number;
  maxDensity: number | null;
  freightClass: number;
  label: string;
};

/** NMFC Item 170 — 13-sub density-based class table (lbs/ft³). */
export const NMFC_DENSITY_SUBS: NmfcDensitySub[] = [
  { sub: 1, minDensity: 0, maxDensity: 1, freightClass: 400, label: "Less than 1" },
  { sub: 2, minDensity: 1, maxDensity: 2, freightClass: 300, label: "1 but less than 2" },
  { sub: 3, minDensity: 2, maxDensity: 4, freightClass: 250, label: "2 but less than 4" },
  { sub: 4, minDensity: 4, maxDensity: 6, freightClass: 175, label: "4 but less than 6" },
  { sub: 5, minDensity: 6, maxDensity: 8, freightClass: 125, label: "6 but less than 8" },
  { sub: 6, minDensity: 8, maxDensity: 10, freightClass: 100, label: "8 but less than 10" },
  { sub: 7, minDensity: 10, maxDensity: 12, freightClass: 92.5, label: "10 but less than 12" },
  { sub: 8, minDensity: 12, maxDensity: 15, freightClass: 85, label: "12 but less than 15" },
  { sub: 9, minDensity: 15, maxDensity: 22.5, freightClass: 70, label: "15 but less than 22.5" },
  { sub: 10, minDensity: 22.5, maxDensity: 30, freightClass: 65, label: "22.5 but less than 30" },
  { sub: 11, minDensity: 30, maxDensity: 35, freightClass: 60, label: "30 but less than 35" },
  { sub: 12, minDensity: 35, maxDensity: 50, freightClass: 55, label: "35 but less than 50" },
  { sub: 13, minDensity: 50, maxDensity: null, freightClass: 50, label: "50 or greater" }
];

export const nmfcCommodityCatalog = catalogData as NmfcCatalogItem[];

export function lookupNmfcDensityClass(density: number): { freightClass: number; sub: number; label: string } {
  const match =
    NMFC_DENSITY_SUBS.find((row) =>
      row.maxDensity === null ? density >= row.minDensity : density >= row.minDensity && density < row.maxDensity
    ) ?? NMFC_DENSITY_SUBS[0];

  return {
    freightClass: match.freightClass,
    sub: match.sub,
    label: match.label
  };
}

function normalizeNmfc(code: string): string {
  return code.replace(/\D/g, "");
}

export function findCatalogItemById(id?: string): NmfcCatalogItem | undefined {
  if (!id) {
    return undefined;
  }

  return nmfcCommodityCatalog.find((item) => item.id === id);
}

export function findCatalogItemByNmfc(nmfcCode?: string): NmfcCatalogItem | undefined {
  if (!nmfcCode) {
    return undefined;
  }

  const normalized = normalizeNmfc(nmfcCode);

  return nmfcCommodityCatalog.find((item) => normalizeNmfc(item.nmfcCode).startsWith(normalized.slice(0, 5)));
}

export function findCatalogItemByName(name?: string): NmfcCatalogItem | undefined {
  if (!name) {
    return undefined;
  }

  const lowered = name.trim().toLowerCase();
  return nmfcCommodityCatalog.find(
    (item) =>
      item.name.toLowerCase() === lowered ||
      item.name.toLowerCase().includes(lowered) ||
      lowered.includes(item.name.toLowerCase())
  );
}

export function resolveCatalogItem({
  commodityCatalogId,
  nmfcCode,
  commodityName
}: {
  commodityCatalogId?: string;
  nmfcCode?: string;
  commodityName?: string;
}): NmfcCatalogItem | undefined {
  return (
    findCatalogItemById(commodityCatalogId) ??
    findCatalogItemByNmfc(nmfcCode) ??
    findCatalogItemByName(commodityName)
  );
}
