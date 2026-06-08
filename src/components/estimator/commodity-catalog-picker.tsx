"use client";

import type { UseFormSetValue } from "react-hook-form";

import { Label } from "@/components/ui/label";
import { findCatalogItemById, nmfcCommodityCatalog } from "@/lib/freight/nmfc-catalog";
import type { ShipmentFormValues } from "@/lib/validations/shipment";

type CommodityCatalogPickerProps = {
  catalogId?: string;
  setValue: UseFormSetValue<ShipmentFormValues>;
};

export function CommodityCatalogPicker({ catalogId, setValue }: CommodityCatalogPickerProps) {
  const selected = findCatalogItemById(catalogId);

  function applyCatalogItem(id: string) {
    const item = findCatalogItemById(id);
    if (!item) {
      return;
    }

    setValue("commodityCatalogId", item.id, { shouldValidate: true, shouldDirty: true });
    setValue("commodityName", item.name, { shouldValidate: true, shouldDirty: true });
    setValue("commodityCategory", item.category, { shouldValidate: true, shouldDirty: true });
    setValue("nmfcCode", item.nmfcCode, { shouldValidate: true, shouldDirty: true });
    setValue("freightClass", "", { shouldValidate: true, shouldDirty: true });
  }

  return (
    <div className="rounded-xl border bg-muted/20 p-4">
      <div className="mb-4">
        <h3 className="font-semibold">Inventory item</h3>
        <p className="text-sm text-muted-foreground">
          Select a catalog item to auto-fill NMFC, description, and density-based freight class rules.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="commodityCatalogId">Catalog item</Label>
        <select
          id="commodityCatalogId"
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          value={catalogId ?? ""}
          onChange={(event) => applyCatalogItem(event.target.value)}
        >
          <option value="" disabled>
            Select inventory item
          </option>
          {nmfcCommodityCatalog.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} · NMFC {item.nmfcCode}
              {item.densityBased ? " · density-based" : ` · class ${item.defaultFreightClass}`}
            </option>
          ))}
        </select>
        {selected ? (
          <div className="rounded-lg border bg-background p-3 text-sm text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">NMFC:</span> {selected.nmfcCode}
              {selected.nmfcItems?.length ? ` (items ${selected.nmfcItems.join(", ")})` : ""}
            </p>
            <p>
              <span className="font-medium text-foreground">Rating:</span>{" "}
              {selected.densityBased
                ? "13-sub density based (NMFC Item 170)"
                : `Fixed class ${selected.defaultFreightClass}`}
            </p>
            {selected.notes ? <p className="mt-1">{selected.notes}</p> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
