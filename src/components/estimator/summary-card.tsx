"use client";

import { AlertTriangle, CheckCircle2, Loader2, MapPin, Package, Scale, Truck } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listSelectedAccessorials } from "@/lib/freight/accessorials";
import { buildQuoteConfidence, hasValidRouting, quoteConfidenceLabel } from "@/lib/freight/quote-confidence";
import { applyQuoteMarkupRange, applyQuoteMarkupRangeFromBounds } from "@/lib/freight/quote-markup";
import { formatNumber } from "@/lib/utils";
import { useEstimatorStore } from "@/store/estimator-store";

export function SummaryCard() {
  const { estimate, input, liveQuote, liveQuoteStatus } = useEstimatorStore();
  const ready = estimate.readinessScore >= 80;
  const selectedAccessorials = listSelectedAccessorials(input.accessorials);
  const routingComplete = hasValidRouting(input.originZip, input.destinationZip);
  const quoteConfidence = buildQuoteConfidence(estimate, liveQuote, routingComplete);
  const confidenceLabel = quoteConfidenceLabel(quoteConfidence, liveQuote);
  const isInitialLoad = liveQuoteStatus === "loading" && !liveQuote?.priceUsd;
  const priceRange = liveQuote?.priceUsd ? applyQuoteMarkupRange(liveQuote.priceUsd) : null;
  const fallbackRange = applyQuoteMarkupRangeFromBounds(estimate.costEstimateLow, estimate.costEstimateHigh);

  const rows = [
    ["Ship from", input.originZip],
    ["Ship to", input.destinationZip || "—"],
    ["Pickup date", input.pickupDate],
    ["NMFC", input.nmfcCode ?? "—"],
    ["Total pallets", estimate.palletsRequired],
    ["Total cartons", estimate.totalBoxes],
    ["Cartons per layer", estimate.boxesPerLayer],
    ["Rows required", estimate.rowsRequired],
    ["Layers per pallet", estimate.layersPerPallet],
    ["Freight class", `Class ${estimate.estimatedFreightClass}`],
    ...(estimate.nmfcDensitySub
      ? [["Density sub", `Sub ${estimate.nmfcDensitySub} (NMFC Item 170)`]]
      : []),
    ...(estimate.pallets.length > 1
      ? estimate.pallets.flatMap((pallet) => [
          [
            `Pallet ${pallet.palletIndex} cartons`,
            `${pallet.boxCount} (${pallet.layers} layer${pallet.layers === 1 ? "" : "s"})`
          ],
          [
            `Pallet ${pallet.palletIndex} dimensions`,
            `${pallet.palletizedLength} x ${pallet.palletizedWidth} x ${pallet.palletizedHeight} in`
          ],
          [`Pallet ${pallet.palletIndex} weight`, `${formatNumber(pallet.weightLbs)} lbs`]
        ])
      : [
          [
            "Total dimensions",
            `${estimate.palletizedLength} x ${estimate.palletizedWidth} x ${estimate.palletizedHeight} in`
          ]
        ]),
    ["Overhang used", `${formatNumber(estimate.overhangLength, 1)} in length / ${formatNumber(estimate.overhangWidth, 1)} in width`],
    ["Product weight", `${formatNumber(estimate.productWeight)} lbs`],
    ["Pallet weight", `${formatNumber(estimate.palletWeightTotal)} lbs (${input.palletWeight} lbs x ${estimate.palletsRequired || 0})`],
    ["Total shipment weight", `${formatNumber(estimate.totalWeight)} lbs`],
    ["Density", `${formatNumber(estimate.density, 2)} lbs/ft³`],
    [
      "Accessorials",
      selectedAccessorials.length > 0 ? selectedAccessorials.join(", ") : "None selected"
    ]
  ];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-br from-slate-950 to-slate-800 text-white dark:from-slate-900 dark:to-slate-800">
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="text-xl">Quote Summary</CardTitle>
            <CardDescription className="text-slate-300">
              Class source: {estimate.classSource}
              {estimate.nmfcDensitySub ? ` · density sub ${estimate.nmfcDensitySub}` : ""}.
            </CardDescription>
          </div>
          <Badge variant={ready ? "secondary" : "outline"} className={!ready ? "border-white/30 text-white" : undefined}>
            {ready ? "Shipment ready" : "Needs review"}
          </Badge>
        </div>
        <div className="grid gap-3 pt-4 sm:grid-cols-3">
          <Metric icon={<Truck className="h-4 w-4" />} label="Pallets" value={estimate.palletsRequired} />
          <Metric icon={<Scale className="h-4 w-4" />} label="Weight" value={`${formatNumber(estimate.totalWeight)} lbs`} />
          <Metric icon={<Package className="h-4 w-4" />} label="Freight Class" value={estimate.estimatedFreightClass} />
        </div>
      </CardHeader>
      <CardContent className="space-y-5 p-6">
        <div className="rounded-lg border bg-muted/30 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Quote confidence</span>
            <span className="font-semibold">{quoteConfidence}%</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-muted">
            <div className="h-2 rounded-full bg-primary" style={{ width: `${quoteConfidence}%` }} />
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{confidenceLabel}</p>
          {isInitialLoad ? (
            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Calculating quote...
            </p>
          ) : null}
          {liveQuote?.status === "success" && liveQuote.priceUsd ? (
            <div className="mt-4 space-y-4 rounded-lg border-2 border-primary/20 bg-background p-4">
              {liveQuote.transitDays ? (
                <div className="rounded-lg bg-primary/10 px-4 py-3 text-center">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Estimated transit time</p>
                  <p className="mt-1 text-3xl font-bold text-primary">
                    {liveQuote.transitDays} business day{liveQuote.transitDays === 1 ? "" : "s"}
                  </p>
                  {liveQuote.deliveryDate ? (
                    <p className="mt-1 text-sm font-semibold text-foreground">Delivery by {liveQuote.deliveryDate}</p>
                  ) : null}
                </div>
              ) : null}
              <div>
                <p className="text-sm text-muted-foreground">Estimated price</p>
                <p className="text-3xl font-bold text-foreground">
                  ${formatNumber(priceRange!.low, 2)} – ${formatNumber(priceRange!.high, 2)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {input.originZip} → {input.destinationZip}
                </span>
                {liveQuote.laneMiles ? <span>{formatNumber(liveQuote.laneMiles)} mi</span> : null}
              </div>
            </div>
          ) : liveQuote?.status === "error" ? (
            <p className="mt-3 text-sm text-destructive">{liveQuote.message}</p>
          ) : !routingComplete ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Enter ship-from and ship-to ZIP codes to calculate estimated linehaul cost.
            </p>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Estimated range: ${formatNumber(fallbackRange.low, 2)}–${formatNumber(fallbackRange.high, 2)}
            </p>
          )}
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Shipment detail</TableHead>
              <TableHead className="text-right">Value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(([label, value]) => (
              <TableRow key={String(label)}>
                <TableCell>{label}</TableCell>
                <TableCell className="text-right font-medium">{value}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="grid gap-2">
          <h4 className="flex items-center gap-2 font-semibold">
            {ready ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <AlertTriangle className="h-4 w-4 text-secondary" />}
            Suggested pallet optimization
          </h4>
          {estimate.recommendations.map((recommendation) => (
            <p key={recommendation} className="rounded-lg bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
              {recommendation}
            </p>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <Badge variant={input.stackable ? "default" : "muted"}>{input.stackable ? "Stackable" : "Do not stack"}</Badge>
          {input.hazmat ? <Badge variant="secondary">Hazmat</Badge> : null}
          {input.fragile ? <Badge variant="secondary">Fragile</Badge> : null}
          {selectedAccessorials.map((accessorial) => (
            <Badge key={accessorial} variant="outline">
              {accessorial}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/10 p-3">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-300">
        {icon}
        {label}
      </div>
      <div className="mt-2 text-2xl font-bold">{value}</div>
    </div>
  );
}
