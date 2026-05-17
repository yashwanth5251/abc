const PRODUCT_PATH = /^\/product\/[^/]+\/([^/?#]+)\/?$/i;

export function parseImprintIdSku(input: string) {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      if (!url.hostname.includes("imprintid.com")) {
        return null;
      }

      const match = url.pathname.match(PRODUCT_PATH);
      return match?.[1]?.toUpperCase() ?? null;
    } catch {
      return null;
    }
  }

  return trimmed.replace(/\s+/g, "").toUpperCase();
}

export function buildImprintIdProductUrl(sku: string) {
  const normalized = sku.trim().toLowerCase();
  return `https://www.imprintid.com/product/${normalized}/${normalized}`;
}
