"use client";

import { AlertTriangle, CheckCircle2, Package, Scale, Truck } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatNumber } from "@/lib/utils";
import { useEstimatorStore } from "@/store/estimator-store";

export function SummaryCard() {
  const { estimate, input } = useEstimatorStore();
  const ready = estimate.readinessScore >= 80;

  const rows = [
    ["Total pallets", estimate.palletsRequired],
    ["Total cartons", estimate.totalBoxes],
    ["Cartons per layer", estimate.boxesPerLayer],
    ["Rows required", estimate.rowsRequired],
    ["Layers per pallet", estimate.layersPerPallet],
    ["Freight class", `Class ${estimate.estimatedFreightClass}`],
    ["Total dimensions", `${estimate.palletizedLength} x ${estimate.palletizedWidth} x ${estimate.palletizedHeight} in`],
    ["Overhang used", `${formatNumber(estimate.overhangLength, 1)} in length / ${formatNumber(estimate.overhangWidth, 1)} in width`],
    ["Shipment weight", `${formatNumber(estimate.totalWeight)} lbs`],
    ["Density", `${formatNumber(estimate.density, 2)} lbs/ft³`]
  ];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-br from-slate-950 to-slate-800 text-white dark:from-slate-900 dark:to-slate-800">
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="text-xl">Quote Summary</CardTitle>
            <CardDescription className="text-slate-300">
              Class source: {estimate.classSource}. Cost range is a placeholder until carrier APIs are connected.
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
            <span className="font-semibold">{estimate.quoteConfidence}%</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-muted">
            <div className="h-2 rounded-full bg-primary" style={{ width: `${estimate.quoteConfidence}%` }} />
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Estimated linehaul placeholder: ${formatNumber(estimate.costEstimateLow)}-${formatNumber(estimate.costEstimateHigh)}
          </p>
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
