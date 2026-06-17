export const QUOTE_MARKUP_RATE = 0.3;
export const QUOTE_RANGE_LOW_BUFFER = 100;
export const QUOTE_RANGE_HIGH_BUFFER = 150;

export function applyQuoteMarkup(basePriceUsd: number): number {
  return Math.round(basePriceUsd * (1 + QUOTE_MARKUP_RATE) * 100) / 100;
}

export function applyQuoteMarkupRange(basePriceUsd: number): { low: number; high: number } {
  const markedUp = applyQuoteMarkup(basePriceUsd);
  return {
    low: Math.round((markedUp + QUOTE_RANGE_LOW_BUFFER) * 100) / 100,
    high: Math.round((markedUp + QUOTE_RANGE_HIGH_BUFFER) * 100) / 100
  };
}

export function applyQuoteMarkupRangeFromBounds(lowUsd: number, highUsd: number): { low: number; high: number } {
  return {
    low: Math.round((applyQuoteMarkup(lowUsd) + QUOTE_RANGE_LOW_BUFFER) * 100) / 100,
    high: Math.round((applyQuoteMarkup(highUsd) + QUOTE_RANGE_HIGH_BUFFER) * 100) / 100
  };
}
