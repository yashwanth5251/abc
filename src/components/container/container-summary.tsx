"use client";

import { AlertTriangle, CheckCircle2, Package } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatNumber } from "@/lib/utils";
import { useContainerPackingStore } from "@/store/container-packing-store";

export function ContainerSummary() {
  const { container, plan } = useContainerPackingStore();
  const ready = plan.utilizationPercent >= 75;

  return (
    <Card>
      <CardHeader className="bg-gradient-to-br from-slate-950 to-slate-800 text-white">
        <CardTitle>Load Plan Summary</CardTitle>
        <CardDescription className="text-slate-300">
          Mixed-SKU container plan for {container.label ?? "container"} based on ready-to-ship inventory.
        </CardDescription>
        <div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Metric label="Cartons loaded" value={plan.totalBoxesLoaded} />
            <Metric label="CBM utilization" value={`${formatNumber(plan.utilizationPercent, 1)}%`} />
            <Metric label="Total weight" value={`${formatNumber(plan.totalWeight)} lbs`} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 p-6">
        <div className="flex flex-wrap gap-2">
          <Badge variant={ready ? "secondary" : "outline"}>{ready ? "Efficient load" : "Under-filled"}</Badge>
          {plan.totalBoxesRemaining > 0 ? (
            <Badge variant="outline" className="border-amber-500 text-amber-700">
              {plan.totalBoxesRemaining} cartons could not fit
            </Badge>
          ) : (
            <Badge variant="outline" className="border-emerald-500 text-emerald-700">
              All ready cartons loaded
            </Badge>
          )}
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Carton</TableHead>
              <TableHead className="text-right">Loaded</TableHead>
              <TableHead className="text-right">Remaining</TableHead>
              <TableHead className="text-right">CBM</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {plan.packedLines.map((line) => (
              <TableRow key={line.boxTypeId}>
                <TableCell>
                  <div>
                    <div className="font-medium">{line.name}</div>
                    <div className="text-xs text-muted-foreground">{line.dimensions}</div>
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium">{line.quantityLoaded}</TableCell>
                <TableCell className="text-right">{line.quantityRemaining}</TableCell>
                <TableCell className="text-right">{formatNumber(line.totalCbm, 2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="rounded-lg border bg-muted/30 p-4">
          <h4 className="mb-2 flex items-center gap-2 font-semibold">
            {ready ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <AlertTriangle className="h-4 w-4 text-amber-500" />}
            Suggested loading sequence
          </h4>
          <ol className="grid gap-1 text-sm text-muted-foreground md:grid-cols-2">
            {plan.loadingSequence.slice(0, 12).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {plan.loadingSequence.length > 12 ? (
            <p className="mt-2 text-xs text-muted-foreground">+ {plan.loadingSequence.length - 12} more in packing slip</p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/10 p-3">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-300">
        <Package className="h-3.5 w-3.5" />
        {label}
      </div>
      <div className="mt-2 text-2xl font-bold">{value}</div>
    </div>
  );
}
