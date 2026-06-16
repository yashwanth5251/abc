"use client";

import { Boxes, Move3d } from "lucide-react";
import type { DragEvent, ReactNode } from "react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useEstimatorStore } from "@/store/estimator-store";
import type { BoxPlacement } from "@/types/freight";

export function PalletVisualization() {
  const { estimate, input } = useEstimatorStore();
  const [view, setView] = useState<"top" | "threeD">("top");
  const [selectedPallet, setSelectedPallet] = useState(1);
  const [manualPlacements, setManualPlacements] = useState<Record<number, { x: number; y: number }>>({});

  const activePallet = estimate.pallets.find((pallet) => pallet.palletIndex === selectedPallet) ?? estimate.pallets[0];
  const hasLayout = estimate.pallets.length > 0 && estimate.palletizedLength > 0 && estimate.palletizedWidth > 0;

  const palletPlacements = useMemo(
    () => estimate.placements.filter((placement) => placement.palletIndex === selectedPallet),
    [estimate.placements, selectedPallet]
  );
  const firstLayerPlacements = useMemo(
    () => palletPlacements.filter((placement) => placement.layer === 1),
    [palletPlacements]
  );

  const scale = hasLayout ? Math.min(520 / estimate.palletizedLength, 380 / estimate.palletizedWidth) : 1;
  const shipmentWidthPx = estimate.palletizedLength * scale;
  const shipmentHeightPx = estimate.palletizedWidth * scale;
  const palletOffsetX = Math.max((estimate.palletizedLength - input.palletLength) / 2, 0) * scale;
  const palletOffsetY = Math.max((estimate.palletizedWidth - input.palletWidth) / 2, 0) * scale;

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const id = Number(event.dataTransfer.getData("box-id"));
    const bounds = event.currentTarget.getBoundingClientRect();
    const box = firstLayerPlacements.find((placement) => placement.id === id);

    if (!box) {
      return;
    }

    setManualPlacements((current) => ({
      ...current,
      [id]: {
        x: Math.max(0, Math.min(event.clientX - bounds.left - (box.length * scale) / 2, shipmentWidthPx - box.length * scale)),
        y: Math.max(0, Math.min(event.clientY - bounds.top - (box.width * scale) / 2, shipmentHeightPx - box.width * scale))
      }
    }));
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>Pallet Layout Preview</CardTitle>
            <CardDescription>
              Top-down arrangement for pallet {selectedPallet}, layer 1. Drag cartons to test manual layout ideas.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            {estimate.pallets.map((pallet) => (
              <button
                key={pallet.palletIndex}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs",
                  selectedPallet === pallet.palletIndex && "bg-secondary text-secondary-foreground"
                )}
                onClick={() => {
                  setSelectedPallet(pallet.palletIndex);
                  setManualPlacements({});
                }}
              >
                Pallet {pallet.palletIndex} ({pallet.boxCount})
              </button>
            ))}
            <button
              className={cn("rounded-full border px-3 py-1 text-xs", view === "top" && "bg-primary text-primary-foreground")}
              onClick={() => setView("top")}
            >
              2D Top
            </button>
            <button
              className={cn("rounded-full border px-3 py-1 text-xs", view === "threeD" && "bg-primary text-primary-foreground")}
              onClick={() => setView("threeD")}
            >
              3D Stack
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {!hasLayout || !activePallet ? (
          <div className="rounded-xl border border-dashed bg-muted/20 p-8 text-center text-sm text-muted-foreground">
            Enter shipment details and calculate to preview pallet layout.
          </div>
        ) : (
          <>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Stat label="Pallet" value={`${input.palletLength} x ${input.palletWidth}`} />
          <Stat
            label={`Pallet ${activePallet.palletIndex} footprint`}
            value={`${activePallet.palletizedLength} x ${activePallet.palletizedWidth}`}
          />
          <Stat label="Carton" value={`${input.boxLength} x ${input.boxWidth} x ${input.boxHeight}`} />
          <Stat label="Layer capacity" value={estimate.boxesPerLayer} />
          <Stat
            label={`Pallet ${activePallet.palletIndex} height`}
            value={`${activePallet.palletizedHeight} in (${activePallet.layers} layers)`}
          />
        </div>

        {view === "top" ? (
          <div className="overflow-x-auto rounded-xl border bg-muted/20 p-4">
            <div
              className="pallet-grid relative mx-auto rounded-lg border border-dashed border-orange-500/70 bg-orange-100/30 shadow-inner dark:bg-orange-950/20"
              style={{ width: shipmentWidthPx, height: shipmentHeightPx }}
              onDragOver={(event) => event.preventDefault()}
              onDrop={onDrop}
            >
              <div
                className="absolute rounded-lg border-4 border-amber-700/70 bg-amber-100/80 dark:bg-amber-950/50"
                style={{
                  left: palletOffsetX,
                  top: palletOffsetY,
                  width: input.palletLength * scale,
                  height: input.palletWidth * scale
                }}
              />
              {firstLayerPlacements.map((placement) => (
                <Carton
                  key={placement.id}
                  placement={placement}
                  scale={scale}
                  manualPosition={manualPlacements[placement.id]}
                />
              ))}
              {(estimate.overhangLength > 0 || estimate.overhangWidth > 0) && (
                <div className="absolute bottom-2 left-2 rounded-md bg-background/90 px-2 py-1 text-xs shadow">
                  Overhang: {estimate.overhangLength.toFixed(1)} in L / {estimate.overhangWidth.toFixed(1)} in W
                </div>
              )}
            </div>
          </div>
        ) : (
          <ThreeDStack
            placements={palletPlacements}
            scale={scale}
            boxHeight={input.boxHeight}
            cartonLength={input.boxLength}
            cartonWidth={input.boxWidth}
            cartonHeight={input.boxHeight}
            palletLength={input.palletLength}
            palletWidth={input.palletWidth}
            palletizedLength={activePallet.palletizedLength}
            palletizedWidth={activePallet.palletizedWidth}
            palletizedHeight={activePallet.palletizedHeight}
            overhangLength={activePallet.overhangLength}
            overhangWidth={activePallet.overhangWidth}
            palletIndex={activePallet.palletIndex}
            boxCount={activePallet.boxCount}
          />
        )}

        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Move3d className="h-4 w-4" />
          <span>Drag-and-drop changes are visual only; the calculation engine keeps the optimized layout.</span>
          <Badge variant="outline">
            <Boxes className="mr-1 h-3 w-3" />
            Multi-pallet ready
          </Badge>
        </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function ThreeDStack({
  placements,
  scale,
  boxHeight,
  cartonLength,
  cartonWidth,
  cartonHeight,
  palletLength,
  palletWidth,
  palletizedLength,
  palletizedWidth,
  palletizedHeight,
  overhangLength,
  overhangWidth,
  palletIndex,
  boxCount
}: {
  placements: BoxPlacement[];
  scale: number;
  boxHeight: number;
  cartonLength: number;
  cartonWidth: number;
  cartonHeight: number;
  palletLength: number;
  palletWidth: number;
  palletizedLength: number;
  palletizedWidth: number;
  palletizedHeight: number;
  overhangLength: number;
  overhangWidth: number;
  palletIndex: number;
  boxCount: number;
}) {
  const visiblePlacements = [...placements]
    .sort((a, b) => a.layer - b.layer || a.y - b.y || a.x - b.x)
    .slice(0, 80);
  const maxLayer = Math.max(...visiblePlacements.map((placement) => placement.layer), 1);
  const unit = Math.min(Math.max(scale * 0.58, 4.2), 7.2);
  const depthX = 0.48;
  const depthY = 0.34;
  const layerHeight = Math.min(Math.max(boxHeight * unit * 0.58, 18), 34);
  const originX = 118;
  const originY = 340;
  const palletTopY = originY + 16;
  const palletLengthPx = palletizedLength * unit;
  const palletDepthX = palletizedWidth * unit * depthX;
  const palletDepthY = palletizedWidth * unit * depthY;
  const stackHeightPx = maxLayer * layerHeight;

  return (
    <div className="overflow-x-auto rounded-xl border bg-gradient-to-br from-white via-slate-50 to-slate-200 p-3 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
      <svg viewBox="0 0 760 460" className="mx-auto min-h-[430px] w-full min-w-[720px]" role="img" aria-label="Clear 3D palletized carton layout">
        <defs>
          <linearGradient id="palletTop" x1="0" x2="1">
            <stop offset="0%" stopColor="#c47a20" />
            <stop offset="100%" stopColor="#8f4f12" />
          </linearGradient>
          <linearGradient id="boxFront" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#d9ad70" />
            <stop offset="100%" stopColor="#b77736" />
          </linearGradient>
          <linearGradient id="boxTop" x1="0" x2="1">
            <stop offset="0%" stopColor="#edc98f" />
            <stop offset="100%" stopColor="#d29a55" />
          </linearGradient>
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" floodOpacity="0.22" />
          </filter>
        </defs>

        <rect x="18" y="18" width="724" height="424" rx="22" fill="rgba(241,245,249,0.88)" />

        <g className="text-xs">
          <rect x="36" y="36" width="210" height="92" rx="12" fill="white" stroke="#d8dee8" filter="url(#softShadow)" />
          <text x="54" y="62" fontWeight="700" fill="#111827">Pallet {palletIndex} · {boxCount} cartons</text>
          <text x="54" y="84" fill="#64748b">Carton: {cartonLength} x {cartonWidth} x {cartonHeight} in</text>
          <text x="54" y="104" fill="#64748b">Pallet: {palletLength} x {palletWidth} in</text>
          <text x="54" y="124" fill="#64748b">Dimensions: {palletizedLength} x {palletizedWidth} x {palletizedHeight} in</text>
        </g>

        <g filter="url(#softShadow)">
          <polygon
            points={`${originX},${palletTopY} ${originX + palletLengthPx},${palletTopY} ${originX + palletLengthPx + palletDepthX},${palletTopY - palletDepthY} ${originX + palletDepthX},${palletTopY - palletDepthY}`}
            fill="url(#palletTop)"
            stroke="#74420d"
            strokeWidth="2"
          />
          {Array.from({ length: 5 }).map((_, index) => {
            const x = originX + 28 + index * (palletLengthPx / 5);
            return <rect key={index} x={x} y={palletTopY + 7} width="42" height="20" rx="5" fill="#a55f13" stroke="#743a08" />;
          })}
          {Array.from({ length: 3 }).map((_, index) => (
            <line
              key={index}
              x1={originX + 12}
              y1={palletTopY - 8 - index * 20}
              x2={originX + palletLengthPx + palletDepthX - 12}
              y2={palletTopY - palletDepthY - 8 - index * 20}
              stroke="#6f3d0a"
              strokeWidth="4"
              opacity="0.35"
            />
          ))}
        </g>

        {visiblePlacements.map((placement) => (
          <SvgCarton
            key={placement.id}
            placement={placement}
            originX={originX}
            originY={originY}
            unit={unit}
            depthX={depthX}
            depthY={depthY}
            layerHeight={layerHeight}
          />
        ))}

        <g stroke="#475569" strokeWidth="1.4" fill="none">
          <line x1={originX} y1="430" x2={originX + palletLengthPx} y2="430" />
          <path d={`M${originX},430 l8,-5 M${originX},430 l8,5 M${originX + palletLengthPx},430 l-8,-5 M${originX + palletLengthPx},430 l-8,5`} />
          <text x={originX + palletLengthPx / 2 - 36} y="422" fill="#334155" stroke="none" fontWeight="700">
            {palletizedLength} in length
          </text>

          <line
            x1={originX + palletLengthPx + 42}
            y1={palletTopY + 5}
            x2={originX + palletLengthPx + palletDepthX + 42}
            y2={palletTopY - palletDepthY + 5}
          />
          <text
            x={originX + palletLengthPx + palletDepthX + 22}
            y={palletTopY - palletDepthY / 2 + 18}
            fill="#334155"
            stroke="none"
            fontWeight="700"
            transform={`rotate(-35 ${originX + palletLengthPx + palletDepthX + 22} ${palletTopY - palletDepthY / 2 + 18})`}
          >
            {palletizedWidth} in width
          </text>

          <line x1="698" y1={originY} x2="698" y2={originY - stackHeightPx} />
          <path d={`M698,${originY} l-5,-8 M698,${originY} l5,-8 M698,${originY - stackHeightPx} l-5,8 M698,${originY - stackHeightPx} l5,8`} />
          <text x="710" y={originY - stackHeightPx / 2} fill="#334155" stroke="none" fontWeight="700">
            {palletizedHeight} in height
          </text>
        </g>

        {(overhangLength > 0 || overhangWidth > 0) && (
          <g>
            <rect x="276" y="36" width="240" height="34" rx="17" fill="#ffedd5" stroke="#fb923c" />
            <text x="296" y="58" fill="#9a3412" fontWeight="700">
              Overhang: {overhangLength.toFixed(1)} in L / {overhangWidth.toFixed(1)} in W
            </text>
          </g>
        )}

        {placements.length > visiblePlacements.length ? (
          <text x="560" y="58" fill="#64748b" fontWeight="700">
            Showing first {visiblePlacements.length} cartons
          </text>
        ) : null}
      </svg>
    </div>
  );
}

function SvgCarton({
  placement,
  originX,
  originY,
  unit,
  depthX,
  depthY,
  layerHeight
}: {
  placement: BoxPlacement;
  originX: number;
  originY: number;
  unit: number;
  depthX: number;
  depthY: number;
  layerHeight: number;
}) {
  const x = originX + placement.x * unit + placement.y * unit * depthX;
  const y = originY + placement.y * unit * depthY - (placement.layer - 1) * layerHeight;
  const width = placement.length * unit;
  const sideX = placement.width * unit * depthX;
  const sideY = placement.width * unit * depthY;
  const h = layerHeight;
  const front = `${x},${y - h} ${x + width},${y - h} ${x + width},${y} ${x},${y}`;
  const top = `${x},${y - h} ${x + width},${y - h} ${x + width + sideX},${y - h - sideY} ${x + sideX},${y - h - sideY}`;
  const side = `${x + width},${y - h} ${x + width + sideX},${y - h - sideY} ${x + width + sideX},${y - sideY} ${x + width},${y}`;

  return (
    <g>
      <polygon points={top} fill="url(#boxTop)" stroke="#8a5726" strokeWidth="1.1" />
      <polygon points={side} fill="#a6652e" stroke="#7c451d" strokeWidth="1.1" />
      <polygon points={front} fill="url(#boxFront)" stroke="#7c451d" strokeWidth="1.1" />
      <line x1={x + width / 2} y1={y - h} x2={x + width / 2} y2={y} stroke="#8a5726" opacity="0.35" />
      <line x1={x + 4} y1={y - h + 6} x2={x + width - 4} y2={y - h + 6} stroke="#8a5726" opacity="0.2" />
      {placement.layer === 1 ? (
        <text x={x + 5} y={y - 7} fill="#5f3515" fontSize="9" fontWeight="700">
          {placement.id}
        </text>
      ) : null}
    </g>
  );
}

function Carton({
  placement,
  scale,
  manualPosition
}: {
  placement: BoxPlacement;
  scale: number;
  manualPosition?: { x: number; y: number };
}) {
  const left = manualPosition?.x ?? placement.x * scale;
  const top = manualPosition?.y ?? placement.y * scale;

  return (
    <div
      draggable
      onDragStart={(event) => event.dataTransfer.setData("box-id", String(placement.id))}
      className="absolute flex cursor-grab items-center justify-center rounded-md border border-blue-950/20 bg-blue-500/85 text-[10px] font-semibold text-white shadow-sm active:cursor-grabbing"
      style={{
        left,
        top,
        width: placement.length * scale,
        height: placement.width * scale
      }}
      title={placement.rotated ? "Rotated carton" : "Standard carton"}
    >
      {placement.id}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 font-semibold">{value}</div>
    </div>
  );
}
