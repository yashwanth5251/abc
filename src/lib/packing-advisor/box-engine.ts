import type { BoxRecommendation, ParsedProduct, ProductDimensions } from "./types";

const STANDARD_CARTONS: Array<[number, number, number]> = [
  [24, 16, 16],
  [20, 16, 14],
  [22, 18, 14],
  [18, 14, 12],
  [26, 20, 18],
  [16, 12, 10],
  [12, 10, 8]
];

const CARTON_TARE_LBS = 1.5;
const CLEARANCE_IN = 0.25;
const MAX_BOX_WEIGHT_LBS = 45;

type Orientation = ProductDimensions;

function orientations(product: ProductDimensions): Orientation[] {
  const dims = [product.lengthIn, product.widthIn, product.heightIn];
  const unique = new Set<string>();
  const results: Orientation[] = [];

  for (const lengthIn of dims) {
    for (const widthIn of dims) {
      for (const heightIn of dims) {
        const key = [lengthIn, widthIn, heightIn].sort((a, b) => a - b).join("x");
        if (unique.has(key)) continue;
        unique.add(key);
        results.push({ lengthIn, widthIn, heightIn, shape: product.shape });
      }
    }
  }

  return results;
}

function packCount(box: [number, number, number], unit: Orientation) {
  const [boxL, boxW, boxH] = box;
  const usableL = boxL - CLEARANCE_IN * 2;
  const usableW = boxW - CLEARANCE_IN * 2;
  const usableH = boxH - CLEARANCE_IN * 2;

  let best = { units: 0, layers: 0, unitsPerLayer: 0, layout: "" };

  for (const [uL, uW, uH] of [
    [unit.lengthIn, unit.widthIn, unit.heightIn],
    [unit.widthIn, unit.lengthIn, unit.heightIn]
  ] as const) {
    const alongL = Math.floor(usableL / uL);
    const alongW = Math.floor(usableW / uW);
    const layers = Math.floor(usableH / uH);
    const unitsPerLayer = alongL * alongW;
    const units = unitsPerLayer * layers;

    if (units > best.units) {
      best = {
        units,
        layers,
        unitsPerLayer,
        layout: `${alongL} x ${alongW} per layer, ${layers} layer${layers === 1 ? "" : "s"}`
      };
    }
  }

  return best;
}

export function recommendBox(product: ParsedProduct): BoxRecommendation | null {
  const orientationsList = orientations(product.dimensions);
  let best: BoxRecommendation | null = null;

  for (const carton of STANDARD_CARTONS) {
    for (const orientation of orientationsList) {
      const packed = packCount(carton, orientation);
      if (packed.units <= 0) continue;

      const boxWeightLbs = Number((packed.units * product.unitWeightLbs + CARTON_TARE_LBS).toFixed(1));
      if (boxWeightLbs > MAX_BOX_WEIGHT_LBS) continue;

      const candidate: BoxRecommendation = {
        boxLengthIn: carton[0],
        boxWidthIn: carton[1],
        boxHeightIn: carton[2],
        unitsPerBox: packed.units,
        boxWeightLbs,
        unitWeightLbs: product.unitWeightLbs,
        layers: packed.layers,
        unitsPerLayer: packed.unitsPerLayer,
        layout: packed.layout,
        confidence: product.source === "description" || product.source === "url" ? "high" : "medium"
      };

      if (
        !best ||
        candidate.unitsPerBox > best.unitsPerBox ||
        (candidate.unitsPerBox === best.unitsPerBox && candidate.boxWeightLbs < best.boxWeightLbs)
      ) {
        best = candidate;
      }
    }
  }

  return best;
}

export function formatProductDimensions(product: ParsedProduct) {
  const { dimensions } = product;
  if (dimensions.shape === "cylindrical") {
    return `${dimensions.heightIn}" H x ${dimensions.widthIn}" W`;
  }
  return `${dimensions.lengthIn}" L x ${dimensions.widthIn}" W x ${dimensions.heightIn}" H`;
}
