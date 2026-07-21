"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Save } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImprintIdProductLookup } from "@/components/estimator/imprintid-product-lookup";
import { CommodityCatalogPicker } from "@/components/estimator/commodity-catalog-picker";
import { accessorialOptions } from "@/lib/freight/accessorials";
import { useEstimatorStore } from "@/store/estimator-store";
import type { FreightEstimatorInput } from "@/types/freight";
import { shipmentInputSchema, type ShipmentFormValues, type ShipmentInputSchema } from "@/lib/validations/shipment";

function Field({
  label,
  error,
  children
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

function emptyNumeric(value: number | undefined) {
  return value && value > 0 ? value : undefined;
}

function toFormDefaults(input: FreightEstimatorInput): ShipmentFormValues {
  return {
    ...input,
    totalUnits: emptyNumeric(input.totalUnits),
    unitsPerBox: emptyNumeric(input.unitsPerBox),
    boxLength: emptyNumeric(input.boxLength),
    boxWidth: emptyNumeric(input.boxWidth),
    boxHeight: emptyNumeric(input.boxHeight),
    boxWeight: emptyNumeric(input.boxWeight),
    freightClass: input.freightClass ?? ""
  };
}

export function ShipmentForm() {
  const { input, setInput } = useEstimatorStore();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<ShipmentFormValues, unknown, ShipmentInputSchema>({
    resolver: zodResolver(shipmentInputSchema),
    defaultValues: toFormDefaults(input),
    mode: "onChange"
  });

  useEffect(() => {
    const subscription = watch((value) => {
      const parsed = shipmentInputSchema.safeParse(value);
      if (parsed.success) {
        setInput(parsed.data as FreightEstimatorInput);
      }
    });

    return () => subscription.unsubscribe();
  }, [setInput, watch]);

  const commodityCatalogId = watch("commodityCatalogId");

  useEffect(() => {
    setValue("palletType", "STANDARD_48X40", { shouldValidate: true });
    setValue("palletLength", 48, { shouldValidate: true });
    setValue("palletWidth", 40, { shouldValidate: true });
    setValue("palletWeight", 20, { shouldValidate: true });
    setValue("maxPalletHeight", 90, { shouldValidate: true });
  }, [setValue]);

  function onSubmit(data: ShipmentInputSchema) {
    setInput(data as FreightEstimatorInput);
  }

  function saveTemplate() {
    window.localStorage.setItem("pallet-freight-template", JSON.stringify(watch()));
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Shipment Input</CardTitle>
            <CardDescription>Enter carton, commodity, and pallet constraints for an LTL-ready estimate.</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={saveTemplate}>
              <Save className="mr-2 h-4 w-4" />
              Save Template
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => window.print()}>
              <Download className="mr-2 h-4 w-4" />
              PDF
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)}>
          <ImprintIdProductLookup setValue={setValue} />
          <CommodityCatalogPicker catalogId={commodityCatalogId} setValue={setValue} />

          <div className="rounded-xl border bg-muted/20 p-4">
            <div className="mb-4">
              <h3 className="font-semibold">Lane & pickup</h3>
              <p className="text-sm text-muted-foreground">
                Ship-from and ship-to ZIP codes are used to calculate lane distance and estimated linehaul cost.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Ship from ZIP" error={errors.originZip?.message}>
                <Input {...register("originZip")} inputMode="numeric" maxLength={5} placeholder="20109" />
              </Field>
              <Field label="Ship to ZIP" error={errors.destinationZip?.message}>
                <Input {...register("destinationZip")} inputMode="numeric" maxLength={5} placeholder="60601" />
              </Field>
              <Field label="Pickup date" error={errors.pickupDate?.message}>
                <Input {...register("pickupDate")} type="date" />
              </Field>
            </div>
          </div>

          <div className="rounded-xl border bg-muted/20 p-4">
            <div className="mb-4">
              <h3 className="font-semibold">Fixed pallet settings</h3>
              <p className="text-sm text-muted-foreground">Standard 48 x 40 pallet with fixed tare weight and max stack height.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border bg-background px-3 py-2 text-sm">
                <div className="text-xs text-muted-foreground">Pallet size</div>
                <div className="font-medium">48 x 40 in</div>
              </div>
              <div className="rounded-lg border bg-background px-3 py-2 text-sm">
                <div className="text-xs text-muted-foreground">Pallet weight</div>
                <div className="font-medium">20 lbs</div>
              </div>
              <div className="rounded-lg border bg-background px-3 py-2 text-sm">
                <div className="text-xs text-muted-foreground">Max pallet height</div>
                <div className="font-medium">90 in</div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-muted/20 p-4">
            <div className="mb-4">
              <h3 className="font-semibold">Accessorial requirements</h3>
              <p className="text-sm text-muted-foreground">
                Select any special services needed at pickup or delivery.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {accessorialOptions.map((option) => (
                <label
                  key={option.key}
                  className="flex cursor-pointer items-start gap-3 rounded-lg border bg-background p-3 text-sm"
                >
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 rounded border-input"
                    {...register(`accessorials.${option.key}`)}
                  />
                  <span>
                    <span className="font-medium">{option.label}</span>
                    <span className="mt-1 block text-muted-foreground">{option.description}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Description" error={errors.commodityName?.message}>
              <Input {...register("commodityName")} placeholder="Enter product description" />
            </Field>
            <Field label="Category" error={errors.commodityCategory?.message}>
              <Input {...register("commodityCategory")} placeholder="Enter category" />
            </Field>
            <Field label="NMFC / Class override">
              <div className="grid grid-cols-2 gap-2">
                <Input {...register("nmfcCode")} placeholder="NMFC code" />
                <Input {...register("freightClass")} type="number" step="0.5" placeholder="Auto" />
              </div>
              <p className="text-xs text-muted-foreground">Leave class blank to use density-based NMFC rating.</p>
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <Field label="Total Units" error={errors.totalUnits?.message}>
              <Input {...register("totalUnits")} type="number" placeholder="0" />
            </Field>
            <Field label="Units Per Box" error={errors.unitsPerBox?.message}>
              <Input {...register("unitsPerBox")} type="number" placeholder="0" />
            </Field>
            <Field label="Box Weight (lbs)" error={errors.boxWeight?.message}>
              <Input {...register("boxWeight")} type="number" step="0.1" placeholder="0" />
            </Field>
            <Field label="Overhang Allowance (in)" error={errors.overhangAllowance?.message}>
              <Input {...register("overhangAllowance")} type="number" step="0.1" min="0" max="6" />
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Box Length (in)" error={errors.boxLength?.message}>
              <Input {...register("boxLength")} type="number" step="0.1" placeholder="0" />
            </Field>
            <Field label="Box Width (in)" error={errors.boxWidth?.message}>
              <Input {...register("boxWidth")} type="number" step="0.1" placeholder="0" />
            </Field>
            <Field label="Box Height (in)" error={errors.boxHeight?.message}>
              <Input {...register("boxHeight")} type="number" step="0.1" placeholder="0" />
            </Field>
          </div>

          <div className="grid gap-3 rounded-lg border bg-muted/40 p-4 sm:grid-cols-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4 rounded border-input" {...register("stackable")} />
              Stackable
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4 rounded border-input" {...register("hazmat")} />
              Hazmat
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4 rounded border-input" {...register("fragile")} />
              Fragile
            </label>
          </div>

          <Button type="submit" className="w-full md:w-auto">
            Calculate Shipment
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
