import { findImprintIdCatalogProduct } from "@/lib/imprintid/catalog";
import { parseImprintIdProductHtml } from "@/lib/imprintid/parser";
import type { ImprintIdLookupResult, ImprintIdProductSpec } from "@/lib/imprintid/types";
import { buildImprintIdProductUrl, parseImprintIdSku } from "@/lib/imprintid/url";

async function fetchImprintIdHtml(url: string) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; PalletFreightEstimator/1.0)",
      Accept: "text/html,application/xhtml+xml"
    },
    cache: "no-store",
    next: { revalidate: 0 }
  });

  if (!response.ok) {
    return null;
  }

  return response.text();
}

function mergeSpecs(catalog: ImprintIdProductSpec | null, scraped: Partial<ImprintIdProductSpec> | null, sku: string) {
  if (!catalog && !scraped) {
    return null;
  }

  const base = catalog ?? {
    sku: sku.toUpperCase(),
    name: scraped?.name ?? sku.toUpperCase(),
    category: scraped?.category ?? "Promotional Products",
    unitsPerBox: 1,
    boxLength: 12,
    boxWidth: 10,
    boxHeight: 8,
    boxWeight: 10
  };

  return {
    ...base,
    ...scraped,
    sku: base.sku,
    name: scraped?.name ?? base.name,
    category: scraped?.category ?? base.category,
    unitsPerBox: scraped?.unitsPerBox ?? base.unitsPerBox,
    boxLength: scraped?.boxLength ?? base.boxLength,
    boxWidth: scraped?.boxWidth ?? base.boxWidth,
    boxHeight: scraped?.boxHeight ?? base.boxHeight,
    boxWeight: scraped?.boxWeight ?? base.boxWeight,
    productUrl: base.productUrl ?? buildImprintIdProductUrl(sku)
  } satisfies ImprintIdProductSpec;
}

export async function lookupImprintIdProduct(input: string): Promise<ImprintIdLookupResult | null> {
  const sku = parseImprintIdSku(input);
  if (!sku) {
    return null;
  }

  const catalogProduct = findImprintIdCatalogProduct(sku);
  const productUrl =
    input.startsWith("http") ? input : catalogProduct?.productUrl ?? buildImprintIdProductUrl(sku);

  let scraped: Partial<ImprintIdProductSpec> | null = null;
  try {
    const html = await fetchImprintIdHtml(productUrl);
    if (html) {
      scraped = parseImprintIdProductHtml(html, sku);
    }
  } catch {
    scraped = null;
  }

  const spec = mergeSpecs(catalogProduct, scraped, sku);
  if (!spec) {
    return null;
  }

  const source = catalogProduct && scraped ? "hybrid" : catalogProduct ? "catalog" : "scraped";
  const message =
    source === "catalog"
      ? "Loaded from ImprintID catalog. Edit any field before calculating."
      : source === "scraped"
        ? "Loaded from ImprintID product page. Edit any field before calculating."
        : "Merged catalog defaults with live ImprintID page data. Edit any field before calculating.";

  return {
    spec,
    source,
    editable: true,
    message
  };
}
