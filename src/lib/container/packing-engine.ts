import { inchesToCbm } from "@/lib/container/cbm";
import type {
  ContainerDimensions,
  ContainerPackPlan,
  ContainerPlacement,
  PackedBoxLine,
  ReadyToShipBox
} from "@/types/container-packing";

const PALETTE = ["#3b82f6", "#f97316", "#22c55e", "#a855f7", "#ef4444", "#14b8a6", "#eab308", "#ec4899"];

type BoxInstance = {
  boxTypeId: string;
  boxName: string;
  sku?: string;
  instanceIndex: number;
  length: number;
  width: number;
  height: number;
  weight: number;
  color: string;
  volume: number;
};

type Point3D = { x: number; y: number; z: number };

function overlaps(
  a: { x: number; y: number; z: number; length: number; width: number; height: number },
  b: { x: number; y: number; z: number; length: number; width: number; height: number }
) {
  return (
    a.x < b.x + b.length &&
    a.x + a.length > b.x &&
    a.y < b.y + b.width &&
    a.y + a.width > b.y &&
    a.z < b.z + b.height &&
    a.z + a.height > b.z
  );
}

function fits(
  placements: ContainerPlacement[],
  container: ContainerDimensions,
  x: number,
  y: number,
  z: number,
  length: number,
  width: number,
  height: number
) {
  if (x + length > container.length || y + width > container.width || z + height > container.height) {
    return false;
  }

  const candidate = { x, y, z, length, width, height };
  return !placements.some((placement) => overlaps(candidate, placement));
}

function getOrientations(box: ReadyToShipBox, color: string, instanceIndex: number): BoxInstance[] {
  return [
    {
      boxTypeId: box.id,
      boxName: box.name,
      sku: box.sku,
      instanceIndex,
      length: box.length,
      width: box.width,
      height: box.height,
      weight: box.weight,
      color,
      volume: box.length * box.width * box.height
    },
    {
      boxTypeId: box.id,
      boxName: box.name,
      sku: box.sku,
      instanceIndex,
      length: box.width,
      width: box.length,
      height: box.height,
      weight: box.weight,
      color,
      volume: box.length * box.width * box.height
    }
  ];
}

function sortPoints(points: Point3D[]) {
  return [...points].sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
}

function addExtremePoints(points: Point3D[], placement: ContainerPlacement) {
  const next = points.filter(
    (point) =>
      !(
        point.x >= placement.x &&
        point.x <= placement.x + placement.length &&
        point.y >= placement.y &&
        point.y <= placement.y + placement.width &&
        point.z >= placement.z &&
        point.z <= placement.z + placement.height
      )
  );

  next.push(
    { x: placement.x + placement.length, y: placement.y, z: placement.z },
    { x: placement.x, y: placement.y + placement.width, z: placement.z },
    { x: placement.x, y: placement.y, z: placement.z + placement.height }
  );

  return next.filter(
    (point, index, array) => array.findIndex((other) => other.x === point.x && other.y === point.y && other.z === point.z) === index
  );
}

export function packContainer(container: ContainerDimensions, boxes: ReadyToShipBox[]): ContainerPackPlan {
  const colorMap = new Map<string, string>();
  boxes.forEach((box, index) => colorMap.set(box.id, PALETTE[index % PALETTE.length]));

  const units: BoxInstance[] = [];
  boxes.forEach((box) => {
    const color = colorMap.get(box.id) ?? PALETTE[0];
    for (let index = 1; index <= box.quantityReady; index += 1) {
      units.push({
        boxTypeId: box.id,
        boxName: box.name,
        sku: box.sku,
        instanceIndex: index,
        length: box.length,
        width: box.width,
        height: box.height,
        weight: box.weight,
        color,
        volume: box.length * box.width * box.height
      });
    }
  });

  units.sort((a, b) => b.volume - a.volume);

  const placements: ContainerPlacement[] = [];
  let points: Point3D[] = [{ x: 0, y: 0, z: 0 }];
  const loadedCounts = new Map<string, number>();

  for (const unit of units) {
    const box = boxes.find((item) => item.id === unit.boxTypeId);
    if (!box) {
      continue;
    }

    let placed = false;
    const orientationOptions = getOrientations(box, unit.color, unit.instanceIndex);

    for (const point of sortPoints(points)) {
      for (const orientation of orientationOptions) {
        if (
          fits(placements, container, point.x, point.y, point.z, orientation.length, orientation.width, orientation.height)
        ) {
          placements.push({
            id: `${unit.boxTypeId}-${unit.instanceIndex}-${placements.length + 1}`,
            boxTypeId: unit.boxTypeId,
            boxName: unit.boxName,
            instanceIndex: unit.instanceIndex,
            x: point.x,
            y: point.y,
            z: point.z,
            length: orientation.length,
            width: orientation.width,
            height: orientation.height,
            rotated: orientation.length !== box.length,
            color: unit.color,
            weight: unit.weight
          });

          points = addExtremePoints(points, placements[placements.length - 1]);
          loadedCounts.set(unit.boxTypeId, (loadedCounts.get(unit.boxTypeId) ?? 0) + 1);
          placed = true;
          break;
        }
      }

      if (placed) {
        break;
      }
    }
  }

  const packedLines: PackedBoxLine[] = boxes.map((box) => {
    const quantityLoaded = loadedCounts.get(box.id) ?? 0;
    const cbmPerUnit = inchesToCbm(box.length, box.width, box.height);

    return {
      boxTypeId: box.id,
      name: box.name,
      sku: box.sku,
      dimensions: `${box.length} x ${box.width} x ${box.height} in`,
      quantityLoaded,
      quantityRemaining: Math.max(box.quantityReady - quantityLoaded, 0),
      cbmPerUnit,
      totalCbm: cbmPerUnit * quantityLoaded,
      totalWeight: box.weight * quantityLoaded
    };
  });

  const containerCbm = inchesToCbm(container.length, container.width, container.height);
  const usedCbm = placements.reduce((sum, placement) => sum + inchesToCbm(placement.length, placement.width, placement.height), 0);
  const totalBoxesLoaded = placements.length;
  const totalBoxesRemaining = boxes.reduce((sum, box) => sum + box.quantityReady, 0) - totalBoxesLoaded;

  const loadingSequence = [...placements]
    .sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x)
    .map((placement, index) => `${index + 1}. ${placement.boxName} #${placement.instanceIndex}`);

  return {
    placements,
    packedLines,
    totalBoxesLoaded,
    totalBoxesRemaining,
    containerCbm,
    usedCbm,
    utilizationPercent: containerCbm > 0 ? (usedCbm / containerCbm) * 100 : 0,
    totalWeight: placements.reduce((sum, placement) => sum + placement.weight, 0),
    loadingSequence
  };
}
