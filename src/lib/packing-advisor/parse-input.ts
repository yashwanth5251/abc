import catalog from "@/data/imprintid-catalog.json";
import { lookupImprintIdProduct } from "@/lib/imprintid/lookup";
import type { ImprintIdProductSpec } from "@/lib/imprintid/types";

import type { BoxRecommendation, ParsedProduct, ProductDimensions } from "./types";

const DRINKWARE_DEFAULTS: Array<{ pattern: RegExp; heightIn: number; diameterIn: number; unitWeightLbs: number }> = [
  { pattern: /\b30\s*oz\b/i, heightIn: 7.5, diameterIn: 4, unitWeightLbs: 0.95 },
  { pattern: /\b24\s*oz\b/i, heightIn: 7, diameterIn: 3.75, unitWeightLbs: 0.85 },
  { pattern: /\b20\s*oz\b/i, heightIn: 6.6, diameterIn: 3.5, unitWeightLbs: 0.75 },
  { pattern: /\b16\s*oz\b/i, heightIn: 6, diameterIn: 3.25, unitWeightLbs: 0.65 },
  { pattern: /\b12\s*oz\b/i, heightIn: 5.5, diameterIn: 3, unitWeightLbs: 0.55 },
  { pattern: /\b11\s*oz\b.*mug|\bmug\b.*\b11\s*oz\b/i, heightIn: 4.5, diameterIn: 3.25, unitWeightLbs: 1.1 },
  { pattern: /\btumbler\b/i, heightIn: 6.6, diameterIn: 3.5, unitWeightLbs: 0.75 },
  { pattern: /\bmug\b/i, heightIn: 4.5, diameterIn: 3.25, unitWeightLbs: 1.1 }
];

function parseNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function toCylindrical(heightIn: number, diameterIn: number): ProductDimensions {
  return {
    lengthIn: diameterIn,
    widthIn: diameterIn,
    heightIn,
    shape: "cylindrical"
  };
}

function parseExplicitDimensions(text: string): ProductDimensions | null {
  const normalized = text.replace(/×/g, "x").replace(/"/g, "");

  const labeled =
    normalized.match(
      /(?:height|h)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(?:in|inch|inches|"|')?\s*(?:x|by|,|\s+and\s+|\s+)?\s*(?:(?:width|w|diameter|dia|d)\s*[:=]?\s*)?(\d+(?:\.\d+)?)/i
    ) ??
    normalized.match(
      /(\d+(?:\.\d+)?)\s*(?:in|inch|inches|"|')?\s*[hH]\s*x\s*(\d+(?:\.\d+)?)\s*(?:in|inch|inches|"|')?\s*[wWdD]/i
    );

  if (labeled) {
    const heightIn = parseNumber(labeled[1]);
    const widthIn = parseNumber(labeled[2]);
    if (heightIn && widthIn) {
      const depthMatch = normalized.match(/(?:depth|d|length|l)\s*[:=]?\s*(\d+(?:\.\d+)?)/i);
      const depthIn = depthMatch ? parseNumber(depthMatch[1]) : widthIn;
      if (depthIn) {
        const cylindrical = /tumbler|mug|cup|bottle|can\b/i.test(text) && !depthMatch;
        return cylindrical
          ? toCylindrical(heightIn, widthIn)
          : { lengthIn: widthIn, widthIn: depthIn, heightIn, shape: "rectangular" };
      }
    }
  }

  const threeDim = normalized.match(/(\d+(?:\.\d+)?)\s*(?:x|\*)\s*(\d+(?:\.\d+)?)\s*(?:x|\*)\s*(\d+(?:\.\d+)?)/i);
  if (threeDim) {
    const a = parseNumber(threeDim[1]);
    const b = parseNumber(threeDim[2]);
    const c = parseNumber(threeDim[3]);
    if (a && b && c) {
      const sorted = [a, b, c].sort((x, y) => y - x);
      return { lengthIn: sorted[0], widthIn: sorted[1], heightIn: sorted[2], shape: "rectangular" };
    }
  }

  const twoDim = normalized.match(/(\d+(?:\.\d+)?)\s*(?:in|inch|inches|"|')?\s*(?:x|\*)\s*(\d+(?:\.\d+)?)/i);
  if (twoDim) {
    const a = parseNumber(twoDim[1]);
    const b = parseNumber(twoDim[2]);
    if (a && b) {
      const heightIn = Math.max(a, b);
      const diameterIn = Math.min(a, b);
      return toCylindrical(heightIn, diameterIn);
    }
  }

  return null;
}

function estimateUnitWeight(text: string, dimensions: ProductDimensions) {
  const ozMatch = text.match(/(\d+(?:\.\d+)?)\s*oz\b/i);
  if (ozMatch) {
    const oz = Number(ozMatch[1]);
    if (/tumbler|mug|cup|bottle|drinkware/i.test(text)) {
      return Math.max(0.45, oz * 0.035 + 0.05);
    }
  }

  if (/tumbler|drinkware/i.test(text)) return 0.75;
  if (/\bmug\b/i.test(text)) return 1.1;
  if (/tote|bag/i.test(text)) return 0.15;
  if (/cap|hat|headwear/i.test(text)) return 0.12;
  if (/power bank|electronics|charger/i.test(text)) return 0.4;

  const volumeCuIn = dimensions.lengthIn * dimensions.widthIn * dimensions.heightIn;
  return Math.max(0.2, Math.min(2.5, volumeCuIn * 0.012));
}

function findCatalogByDescription(text: string): ImprintIdProductSpec | null {
  const normalized = text.toLowerCase();
  const products = catalog as ImprintIdProductSpec[];

  const scored = products
    .map((product) => {
      const name = product.name.toLowerCase();
      const tokens = normalized.split(/\W+/).filter((token) => token.length > 2);
      const hits = tokens.filter((token) => name.includes(token) || product.category.toLowerCase().includes(token)).length;
      return { product, hits };
    })
    .filter((entry) => entry.hits > 0)
    .sort((a, b) => b.hits - a.hits);

  return scored[0]?.product ?? null;
}

function fromCatalogMatch(product: ImprintIdProductSpec, source: ParsedProduct["source"]): ParsedProduct {
  const unitWeightLbs = Number((product.boxWeight / product.unitsPerBox).toFixed(2));
  return {
    name: product.name,
    dimensions: {
      lengthIn: Math.min(product.boxLength, product.boxWidth) / 4,
      widthIn: Math.min(product.boxLength, product.boxWidth) / 4,
      heightIn: product.boxHeight / 2,
      shape: /tumbler|mug|cup/i.test(product.name) ? "cylindrical" : "rectangular"
    },
    unitWeightLbs,
    source,
    notes: [`Matched catalog item ${product.sku}.`]
  };
}

export async function parseProductInput(input: string): Promise<{
  product: ParsedProduct;
  knownBox?: BoxRecommendation;
} | null> {
  const text = input.trim();
  if (!text) return null;

  if (/^https?:\/\//i.test(text) || /^[A-Z0-9-]{3,}$/i.test(text)) {
    const lookup = await lookupImprintIdProduct(text);
    if (lookup) {
      const { spec } = lookup;
      const product: ParsedProduct = {
        name: spec.name,
        dimensions: parseExplicitDimensions(text) ?? inferDimensionsFromSpec(spec),
        unitWeightLbs: Number((spec.boxWeight / spec.unitsPerBox).toFixed(2)),
        source: "url",
        notes: [lookup.message ?? "Loaded product details from link."]
      };

      return {
        product,
        knownBox: recommendationFromSpec(spec)
      };
    }
  }

  const catalogMatch = findCatalogByDescription(text);
  const explicitDimensions = parseExplicitDimensions(text);

  if (catalogMatch && !explicitDimensions) {
    return {
      product: fromCatalogMatch(catalogMatch, "catalog"),
      knownBox: recommendationFromSpec(catalogMatch)
    };
  }

  const drinkwareDefault = DRINKWARE_DEFAULTS.find((entry) => entry.pattern.test(text));
  const dimensions =
    explicitDimensions ??
    (drinkwareDefault
      ? toCylindrical(drinkwareDefault.heightIn, drinkwareDefault.diameterIn)
      : null);

  if (!dimensions) {
    return null;
  }

  const unitWeightLbs = drinkwareDefault?.unitWeightLbs ?? estimateUnitWeight(text, dimensions);
  const name =
    text
      .split(/[,\n]/)[0]
      ?.trim()
      .slice(0, 80) || "Product";

  return {
    product: {
      name,
      dimensions,
      unitWeightLbs,
      source: explicitDimensions ? "description" : "default",
      notes: explicitDimensions
        ? ["Parsed product dimensions from your description."]
        : ["Applied industry default dimensions for this product type."]
    }
  };
}

function inferDimensionsFromSpec(spec: ImprintIdProductSpec): ProductDimensions {
  if (/tumbler|mug|cup/i.test(spec.name)) {
    return toCylindrical(6.6, 3.5);
  }
  return {
    lengthIn: Math.max(4, spec.boxLength / 5),
    widthIn: Math.max(3, spec.boxWidth / 5),
    heightIn: Math.max(2, spec.boxHeight / 4),
    shape: "rectangular"
  };
}

function recommendationFromSpec(spec: ImprintIdProductSpec): BoxRecommendation {
  const unitWeightLbs = Number((spec.boxWeight / spec.unitsPerBox).toFixed(2));
  const unitsPerLayer = Math.max(1, Math.round(Math.sqrt(spec.unitsPerBox)));
  const layers = Math.max(1, Math.round(spec.unitsPerBox / unitsPerLayer));

  return {
    boxLengthIn: spec.boxLength,
    boxWidthIn: spec.boxWidth,
    boxHeightIn: spec.boxHeight,
    unitsPerBox: spec.unitsPerBox,
    boxWeightLbs: spec.boxWeight,
    unitWeightLbs,
    layers,
    unitsPerLayer,
    layout: `${unitsPerLayer} units per layer, ${layers} layer${layers === 1 ? "" : "s"}`,
    confidence: "high"
  };
}
