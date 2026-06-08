import { create } from "zustand";

import { packContainer } from "@/lib/container/packing-engine";
import type { ContainerDimensions, ContainerPackPlan, ReadyToShipBox } from "@/types/container-packing";

export const defaultContainer: ContainerDimensions = {
  label: "40ft High Cube",
  length: 473,
  width: 92,
  height: 102
};

export const defaultReadyBoxes: ReadyToShipBox[] = [
  {
    id: "sku-a",
    name: "Tumbler Carton A",
    sku: "TMBLR-A",
    length: 24,
    width: 16,
    height: 16,
    weight: 38,
    quantityReady: 12
  },
  {
    id: "sku-b",
    name: "Accessory Carton B",
    sku: "ACC-B",
    length: 18,
    width: 14,
    height: 12,
    weight: 22,
    quantityReady: 20
  },
  {
    id: "sku-c",
    name: "Display Carton C",
    sku: "DSP-C",
    length: 30,
    width: 20,
    height: 18,
    weight: 45,
    quantityReady: 8
  }
];

type ContainerPackingStore = {
  container: ContainerDimensions;
  boxes: ReadyToShipBox[];
  plan: ContainerPackPlan;
  animationStep: number;
  isAnimating: boolean;
  setContainer: (container: ContainerDimensions) => void;
  setBoxes: (boxes: ReadyToShipBox[]) => void;
  recalculate: () => void;
  setAnimationStep: (step: number) => void;
  setIsAnimating: (value: boolean) => void;
  resetExample: () => void;
};

function buildPlan(container: ContainerDimensions, boxes: ReadyToShipBox[]) {
  return packContainer(container, boxes);
}

export const useContainerPackingStore = create<ContainerPackingStore>((set, get) => ({
  container: defaultContainer,
  boxes: defaultReadyBoxes,
  plan: buildPlan(defaultContainer, defaultReadyBoxes),
  animationStep: 0,
  isAnimating: false,
  setContainer: (container) => {
    const plan = buildPlan(container, get().boxes);
    set({ container, plan, animationStep: plan.placements.length });
  },
  setBoxes: (boxes) => {
    const plan = buildPlan(get().container, boxes);
    set({ boxes, plan, animationStep: plan.placements.length });
  },
  recalculate: () => {
    const plan = buildPlan(get().container, get().boxes);
    set({ plan, animationStep: plan.placements.length });
  },
  setAnimationStep: (animationStep) => set({ animationStep }),
  setIsAnimating: (isAnimating) => set({ isAnimating }),
  resetExample: () =>
    set({
      container: defaultContainer,
      boxes: defaultReadyBoxes,
      plan: buildPlan(defaultContainer, defaultReadyBoxes),
      animationStep: 0,
      isAnimating: false
    })
}));
