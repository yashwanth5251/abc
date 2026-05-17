import catalog from "@/data/imprintid-catalog.json";
import type { ImprintIdProductSpec } from "@/lib/imprintid/types";

const products = catalog as ImprintIdProductSpec[];

export function listImprintIdCatalog(query?: string) {
  const normalized = query?.trim().toLowerCase();
  if (!normalized) {
    return products;
  }

  return products.filter(
    (product) =>
      product.sku.toLowerCase().includes(normalized) ||
      product.name.toLowerCase().includes(normalized) ||
      product.category.toLowerCase().includes(normalized)
  );
}

export function findImprintIdCatalogProduct(sku: string) {
  const normalized = sku.trim().toUpperCase();
  return products.find((product) => product.sku.toUpperCase() === normalized) ?? null;
}
