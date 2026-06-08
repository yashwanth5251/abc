export type ContainerDimensions = {
  length: number;
  width: number;
  height: number;
  label?: string;
};

export type ReadyToShipBox = {
  id: string;
  name: string;
  length: number;
  width: number;
  height: number;
  weight: number;
  quantityReady: number;
  sku?: string;
};

export type ContainerPlacement = {
  id: string;
  boxTypeId: string;
  boxName: string;
  instanceIndex: number;
  x: number;
  y: number;
  z: number;
  length: number;
  width: number;
  height: number;
  rotated: boolean;
  color: string;
  weight: number;
};

export type PackedBoxLine = {
  boxTypeId: string;
  name: string;
  sku?: string;
  dimensions: string;
  quantityLoaded: number;
  quantityRemaining: number;
  cbmPerUnit: number;
  totalCbm: number;
  totalWeight: number;
};

export type ContainerPackPlan = {
  placements: ContainerPlacement[];
  packedLines: PackedBoxLine[];
  totalBoxesLoaded: number;
  totalBoxesRemaining: number;
  containerCbm: number;
  usedCbm: number;
  utilizationPercent: number;
  totalWeight: number;
  loadingSequence: string[];
};
