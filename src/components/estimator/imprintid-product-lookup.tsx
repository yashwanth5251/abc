"use client";

import { ExternalLink, Loader2, Search } from "lucide-react";
import { useState } from "react";
import type { UseFormSetValue } from "react-hook-form";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ImprintIdLookupResult } from "@/lib/imprintid/types";
import type { ShipmentFormValues } from "@/lib/validations/shipment";

type ImprintIdProductLookupProps = {
  setValue: UseFormSetValue<ShipmentFormValues>;
  onLoaded?: (result: ImprintIdLookupResult) => void;
};

export function ImprintIdProductLookup({ setValue, onLoaded }: ImprintIdProductLookupProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<ImprintIdLookupResult["spec"][]>([]);
  const [lastLoaded, setLastLoaded] = useState<ImprintIdLookupResult | null>(null);

  async function searchCatalog(value: string) {
    if (value.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const response = await fetch(`/api/imprintid/search?q=${encodeURIComponent(value)}`);
    if (!response.ok) {
      return;
    }

    const data = (await response.json()) as { products: ImprintIdLookupResult["spec"][] };
    setSuggestions(data.products.slice(0, 5));
  }

  async function loadProduct(input: string) {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/imprintid/product?q=${encodeURIComponent(input)}`);
      const payload = await response.json();

      if (!response.ok) {
        setError(payload.error ?? "Unable to load product from ImprintID.");
        return;
      }

      const result = payload as ImprintIdLookupResult;
      applySpec(result);
      setLastLoaded(result);
      setQuery(result.spec.sku);
      onLoaded?.(result);
    } catch {
      setError("Unable to reach ImprintID lookup service.");
    } finally {
      setLoading(false);
    }
  }

  function applySpec(result: ImprintIdLookupResult) {
    const { spec } = result;
    setValue("commodityName", spec.name, { shouldValidate: true, shouldDirty: true });
    setValue("commodityCategory", spec.category, { shouldValidate: true, shouldDirty: true });
    setValue("unitsPerBox", spec.unitsPerBox, { shouldValidate: true, shouldDirty: true });
    setValue("boxLength", spec.boxLength, { shouldValidate: true, shouldDirty: true });
    setValue("boxWidth", spec.boxWidth, { shouldValidate: true, shouldDirty: true });
    setValue("boxHeight", spec.boxHeight, { shouldValidate: true, shouldDirty: true });
    setValue("boxWeight", spec.boxWeight, { shouldValidate: true, shouldDirty: true });
  }

  return (
    <div className="rounded-xl border border-orange-200/80 bg-orange-50/60 p-4 dark:border-orange-900/50 dark:bg-orange-950/20">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="flex-1 space-y-2">
          <Label htmlFor="imprintid-query">ImprintID product SKU or URL</Label>
          <Input
            id="imprintid-query"
            value={query}
            onChange={(event) => {
              const value = event.target.value;
              setQuery(value);
              void searchCatalog(value);
            }}
            placeholder="PBKM17 or https://www.imprintid.com/product/..."
          />
          <p className="text-xs text-muted-foreground">
            Loads units per box, weight, and carton dimensions from{" "}
            <a
              href="https://www.imprintid.com/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              ImprintID
            </a>
            . All fields remain editable after import.
          </p>
        </div>
        <Button type="button" onClick={() => void loadProduct(query)} disabled={loading || !query.trim()}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
          Load Product
        </Button>
      </div>

      {suggestions.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((product) => (
            <button
              key={product.sku}
              type="button"
              onClick={() => void loadProduct(product.sku)}
              className="rounded-full border bg-background px-3 py-1 text-xs font-medium shadow-sm transition hover:border-primary"
            >
              {product.sku} · {product.name}
            </button>
          ))}
        </div>
      ) : null}

      {lastLoaded ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="secondary">Loaded: {lastLoaded.spec.sku}</Badge>
            <Badge variant="outline">Source: {lastLoaded.source}</Badge>
            {lastLoaded.spec.productUrl ? (
              <a
                href={lastLoaded.spec.productUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                View on ImprintID <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
            {lastLoaded.message ? <span className="text-muted-foreground">{lastLoaded.message}</span> : null}
        </div>
      ) : null}

      {error ? <p className="mt-2 text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
