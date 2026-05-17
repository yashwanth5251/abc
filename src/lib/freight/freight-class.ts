const commodityClassMap: Record<string, number> = {
  tumblers: 125,
  electronics: 150,
  furniture: 175,
  "metal parts": 70
};

const densityClassTable = [
  { minDensity: 50, freightClass: 50 },
  { minDensity: 35, freightClass: 55 },
  { minDensity: 30, freightClass: 60 },
  { minDensity: 22.5, freightClass: 65 },
  { minDensity: 15, freightClass: 70 },
  { minDensity: 13.5, freightClass: 77.5 },
  { minDensity: 12, freightClass: 85 },
  { minDensity: 10.5, freightClass: 92.5 },
  { minDensity: 9, freightClass: 100 },
  { minDensity: 8, freightClass: 110 },
  { minDensity: 7, freightClass: 125 },
  { minDensity: 6, freightClass: 150 },
  { minDensity: 5, freightClass: 175 },
  { minDensity: 4, freightClass: 200 },
  { minDensity: 3, freightClass: 250 },
  { minDensity: 2, freightClass: 300 },
  { minDensity: 1, freightClass: 400 },
  { minDensity: 0, freightClass: 500 }
];

export function lookupCommodityFreightClass(commodityName: string) {
  return commodityClassMap[commodityName.trim().toLowerCase()];
}

export function lookupDensityFreightClass(density: number) {
  return densityClassTable.find((row) => density >= row.minDensity)?.freightClass ?? 500;
}

export function estimateFreightClass({
  commodityName,
  density,
  enteredFreightClass
}: {
  commodityName: string;
  density: number;
  enteredFreightClass?: number;
}) {
  if (enteredFreightClass) {
    return { freightClass: enteredFreightClass, source: "entered" as const };
  }

  const commodityClass = lookupCommodityFreightClass(commodityName);
  if (commodityClass) {
    return { freightClass: commodityClass, source: "commodity" as const };
  }

  return {
    freightClass: lookupDensityFreightClass(density),
    source: "density" as const
  };
}
