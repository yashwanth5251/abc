"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/utils";
import { useContainerPackingStore } from "@/store/container-packing-store";
import type { ContainerPlacement } from "@/types/container-packing";

export function ContainerVisualization() {
  const { container, plan, animationStep, isAnimating, setAnimationStep, setIsAnimating } = useContainerPackingStore();

  const visiblePlacements = plan.placements.slice(0, animationStep);
  const unit = Math.min(520 / container.length, 200 / container.width, 4.5);
  const depthX = 0.42;
  const depthY = 0.3;
  const originX = 90;
  const originY = 300;
  const floorY = originY + 18;

  useEffect(() => {
    if (!isAnimating) {
      return;
    }

    if (animationStep >= plan.placements.length) {
      setIsAnimating(false);
      return;
    }

    const timer = window.setTimeout(() => setAnimationStep(animationStep + 1), 350);
    return () => window.clearTimeout(timer);
  }, [animationStep, isAnimating, plan.placements.length, setAnimationStep, setIsAnimating]);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>3D Container Fill Animation</CardTitle>
            <CardDescription>
              Watch cartons load in sequence. Colors represent different ready-to-ship SKUs.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                if (isAnimating) {
                  setIsAnimating(false);
                } else {
                  setAnimationStep(0);
                  setIsAnimating(true);
                }
              }}
            >
              {isAnimating ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
              {isAnimating ? "Pause" : "Play fill"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIsAnimating(false);
                setAnimationStep(plan.placements.length);
              }}
            >
              Show all
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsAnimating(false);
                setAnimationStep(0);
              }}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-4 text-sm">
          <Stat label="Loaded" value={`${visiblePlacements.length} / ${plan.placements.length} cartons`} />
          <Stat label="CBM used" value={`${formatNumber(plan.usedCbm, 2)} / ${formatNumber(plan.containerCbm, 2)}`} />
          <Stat label="Utilization" value={`${formatNumber(plan.utilizationPercent, 1)}%`} />
        </div>

        <div className="overflow-x-auto rounded-xl border bg-gradient-to-br from-slate-50 to-slate-200 p-3 dark:from-slate-900 dark:to-slate-950">
          <svg viewBox="0 0 700 380" className="mx-auto min-h-[360px] w-full min-w-[680px]" role="img" aria-label="Animated container packing view">
            <rect x="10" y="10" width="680" height="360" rx="18" fill="rgba(241,245,249,0.9)" />

            <ContainerShell
              originX={originX}
              floorY={floorY}
              length={container.length * unit}
              width={container.width * unit}
              depthX={container.width * unit * depthX}
              depthY={container.width * unit * depthY}
              label={container.label ?? "Container"}
            />

            {visiblePlacements.map((placement, index) => (
              <Carton key={placement.id} placement={placement} originX={originX} floorY={floorY} unit={unit} depthX={depthX} depthY={depthY} highlight={index === visiblePlacements.length - 1 && isAnimating} />
            ))}

            <text x="520" y="34" fill="#64748b" fontSize="12" fontWeight="700">
              Step {animationStep} of {plan.placements.length}
            </text>
          </svg>
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card px-3 py-2">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-semibold">{value}</div>
    </div>
  );
}

function ContainerShell({
  originX,
  floorY,
  length,
  width,
  depthX,
  depthY,
  label
}: {
  originX: number;
  floorY: number;
  length: number;
  width: number;
  depthX: number;
  depthY: number;
  label: string;
}) {
  const top = `${originX},${floorY} ${originX + length},${floorY} ${originX + length + depthX},${floorY - depthY} ${originX + depthX},${floorY - depthY}`;

  return (
    <g opacity="0.35">
      <polygon points={top} fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />
      <text x={originX + 8} y={floorY - depthY - 8} fill="#475569" fontSize="11" fontWeight="700">
        {label}
      </text>
    </g>
  );
}

function Carton({
  placement,
  originX,
  floorY,
  unit,
  depthX,
  depthY,
  highlight
}: {
  placement: ContainerPlacement;
  originX: number;
  floorY: number;
  unit: number;
  depthX: number;
  depthY: number;
  highlight?: boolean;
}) {
  const x = originX + placement.x * unit + placement.y * unit * depthX;
  const y = floorY + placement.y * unit * depthY - placement.z * unit * 0.55;
  const w = placement.length * unit;
  const d = placement.width * unit * depthY;
  const h = placement.height * unit * 0.55;
  const front = `${x},${y - h} ${x + w},${y - h} ${x + w},${y} ${x},${y}`;
  const top = `${x},${y - h} ${x + w},${y - h} ${x + w + placement.width * unit * depthX * 0.15},${y - h - d} ${x + placement.width * unit * depthX * 0.15},${y - h - d}`;
  const side = `${x + w},${y - h} ${x + w + placement.width * unit * depthX * 0.15},${y - h - d} ${x + w + placement.width * unit * depthX * 0.15},${y - d} ${x + w},${y}`;

  return (
    <g>
      <polygon points={top} fill={placement.color} opacity="0.95" stroke={highlight ? "#0f172a" : "#334155"} strokeWidth={highlight ? 2 : 1} />
      <polygon points={side} fill={placement.color} opacity="0.75" stroke="#334155" strokeWidth="1" />
      <polygon points={front} fill={placement.color} stroke={highlight ? "#0f172a" : "#334155"} strokeWidth={highlight ? 2 : 1} />
    </g>
  );
}
