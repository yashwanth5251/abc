"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatNumber } from "@/lib/utils";
import { useContainerPackingStore } from "@/store/container-packing-store";

export function PackingSlip() {
  const { container, plan } = useContainerPackingStore();
  const slipId = `PS-${Date.now().toString().slice(-8)}`;

  return (
    <Card id="packing-slip">
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Container Packing Slip</CardTitle>
            <CardDescription>Warehouse load list generated from the optimized mixed-SKU plan.</CardDescription>
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={() => window.print()}>
            <Download className="mr-2 h-4 w-4" />
            Print / PDF
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div>
          <div className="grid gap-2 rounded-lg border bg-muted/20 p-4 md:grid-cols-2">
            <div>
              <div className="text-xs uppercase text-muted-foreground">Packing slip</div>
              <div className="font-semibold">{slipId}</div>
            </div>
            <div>
              <div className="text-xs uppercase text-muted-foreground">Container</div>
              <div className="font-semibold">
                {container.label} ({container.length} x {container.width} x {container.height} in)
              </div>
            </div>
            <div>
              <div className="text-xs uppercase text-muted-foreground">Total loaded</div>
              <div>
                <div className="font-semibold">
                  {plan.totalBoxesLoaded} cartons · {formatNumber(plan.usedCbm, 2)} CBM · {formatNumber(plan.totalWeight)} lbs
                </div>
              </div>
            </div>
            <div>
              <div className="text-xs uppercase text-muted-foreground">Utilization</div>
              <div className="font-semibold">{formatNumber(plan.utilizationPercent, 1)}%</div>
            </div>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>#</TableHead>
              <TableHead>SKU / Carton</TableHead>
              <TableHead>Dimensions</TableHead>
              <TableHead className="text-right">Qty load</TableHead>
              <TableHead className="text-right">CBM</TableHead>
              <TableHead className="text-right">Weight</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {plan.packedLines
              .filter((line) => line.quantityLoaded > 0)
              .map((line, index) => (
                <TableRow key={line.boxTypeId}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>
                    <div className="font-medium">{line.sku || line.name}</div>
                    <div className="text-xs text-muted-foreground">{line.name}</div>
                  </TableCell>
                  <TableCell>{line.dimensions}</TableCell>
                  <TableCell className="text-right">{line.quantityLoaded}</TableCell>
                  <TableCell className="text-right">{formatNumber(line.totalCbm, 2)}</TableCell>
                  <TableCell className="text-right">{formatNumber(line.totalWeight, 1)}</TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>

        <div>
          <div className="mb-2 font-semibold">Load sequence</div>
          <ol className="grid gap-1 text-muted-foreground md:grid-cols-2">
            {plan.loadingSequence.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        {plan.totalBoxesRemaining > 0 ? (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900">
            <div className="font-semibold">Not loaded (overflow)</div>
            <ul className="mt-1">
              {plan.packedLines
                .filter((line) => line.quantityRemaining > 0)
                .map((line) => (
                  <li key={line.boxTypeId}>
                    {line.name}: {line.quantityRemaining} cartons remaining
                  </li>
                ))}
            </ul>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
