import { formatProductDimensions, recommendBox } from "./box-engine";
import { parseProductInput } from "./parse-input";
import type { PackingAdvice } from "./types";

export async function buildPackingAdvice(input: string): Promise<PackingAdvice | null> {
  const parsed = await parseProductInput(input);
  if (!parsed) {
    return null;
  }

  const { product, knownBox } = parsed;
  const recommendation = knownBox ?? recommendBox(product);
  if (!recommendation) {
    return null;
  }

  const dims = formatProductDimensions(product);
  const message = [
    `For **${product.name}** (${dims}), I recommend packing **${recommendation.unitsPerBox} units** in a **${recommendation.boxLengthIn} x ${recommendation.boxWidthIn} x ${recommendation.boxHeightIn}** carton.`,
    `Estimated carton weight: **${recommendation.boxWeightLbs} lbs** (~${recommendation.unitWeightLbs} lb per unit + carton).`,
    `Layout: ${recommendation.layout}.`
  ].join("\n\n");

  return { product, recommendation, message };
}
