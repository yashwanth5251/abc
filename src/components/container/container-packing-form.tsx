"use client";

import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { useId } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useContainerPackingStore } from "@/store/container-packing-store";
import type { ReadyToShipBox } from "@/types/container-packing";

const CONTAINER_PRESETS = [
  { label: "20ft Standard", length: 232, width: 92, height: 94 },
  { label: "40ft Standard", length: 473, width: 92, height: 94 },
  { label: "40ft High Cube", length: 473, width: 92, height: 102 }
];

function newBox(): ReadyToShipBox {
  return {
    id: `box-${Date.now()}`,
    name: "New Carton",
    sku: "",
    length: 20,
    width: 16,
    height: 14,
    weight: 25,
    quantityReady: 10
  };
}

export function ContainerPackingForm() {
  const baseId = useId();
  const { container, boxes, setContainer, setBoxes, recalculate, resetExample } = useContainerPackingStore();

  function updateBox(id: string, patch: Partial<ReadyToShipBox>) {
    setBoxes(boxes.map((box) => (box.id === id ? { ...box, ...patch } : box)));
  }

  function removeBox(id: string) {
    setBoxes(boxes.filter((box) => box.id !== id));
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Container & Ready-to-Ship Inputs</CardTitle>
            <CardDescription>
              Enter container capacity and multiple carton types. The planner suggests the best mixed load based on CBM.
            </CardDescription>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={resetExample}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset Example
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          <div className="space-y-2 md:col-span-4">
            <Label>Container preset</Label>
            <div className="flex flex-wrap gap-2">
              {CONTAINER_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setContainer({ ...container, ...preset })}
                  className="rounded-full border px-3 py-1 text-xs font-medium transition hover:border-primary"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Length (in)</Label>
            <Input
              type="number"
              value={container.length}
              onChange={(event) => setContainer({ ...container, length: Number(event.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label>Width (in)</Label>
            <Input
              type="number"
              value={container.width}
              onChange={(event) => setContainer({ ...container, width: Number(event.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label>Height (in)</Label>
            <Input
              type="number"
              value={container.height}
              onChange={(event) => setContainer({ ...container, height: Number(event.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label>Container label</Label>
            <Input
              value={container.label ?? ""}
              onChange={(event) => setContainer({ ...container, label: event.target.value })}
              placeholder="40ft High Cube"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-base">Ready-to-ship cartons</Label>
            <Button type="button" variant="outline" size="sm" onClick={() => setBoxes([...boxes, newBox()])}>
              <Plus className="mr-2 h-4 w-4" />
              Add carton type
            </Button>
          </div>

          {boxes.map((box, index) => (
            <div key={box.id} className="rounded-xl border bg-muted/20 p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="font-medium">Carton {index + 1}</div>
                <Button type="button" variant="ghost" size="sm" onClick={() => removeBox(box.id)} disabled={boxes.length === 1}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid gap-3 md:grid-cols-4">
                <div className="space-y-1">
                  <Label htmlFor={`${baseId}-${box.id}-name`}>Name</Label>
                  <Input id={`${baseId}-${box.id}-name`} value={box.name} onChange={(e) => updateBox(box.id, { name: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`${baseId}-${box.id}-sku`}>SKU</Label>
                  <Input id={`${baseId}-${box.id}-sku`} value={box.sku ?? ""} onChange={(e) => updateBox(box.id, { sku: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`${baseId}-${box.id}-qty`}>Qty ready</Label>
                  <Input
                    id={`${baseId}-${box.id}-qty`}
                    type="number"
                    value={box.quantityReady}
                    onChange={(e) => updateBox(box.id, { quantityReady: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`${baseId}-${box.id}-weight`}>Weight (lbs)</Label>
                  <Input
                    id={`${baseId}-${box.id}-weight`}
                    type="number"
                    step="0.1"
                    value={box.weight}
                    onChange={(e) => updateBox(box.id, { weight: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`${baseId}-${box.id}-l`}>Length</Label>
                  <Input
                    id={`${baseId}-${box.id}-l`}
                    type="number"
                    step="0.1"
                    value={box.length}
                    onChange={(e) => updateBox(box.id, { length: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`${baseId}-${box.id}-w`}>Width</Label>
                  <Input
                    id={`${baseId}-${box.id}-w`}
                    type="number"
                    step="0.1"
                    value={box.width}
                    onChange={(e) => updateBox(box.id, { width: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`${baseId}-${box.id}-h`}>Height</Label>
                  <Input
                    id={`${baseId}-${box.id}-h`}
                    type="number"
                    step="0.1"
                    value={box.height}
                    onChange={(e) => updateBox(box.id, { height: Number(e.target.value) })}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <Button type="button" onClick={recalculate} className="w-full md:w-auto">
          Calculate container load
        </Button>
      </CardContent>
    </Card>
  );
}
