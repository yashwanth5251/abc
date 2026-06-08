import type { BoxPlacement, FreightEstimatorInput, PalletLayerLayout, PalletPlan, PalletSummary } from "@/types/freight";

type Shelf = {
  boxLength: number;
  boxWidth: number;
  depth: number;
  boxesAcross: number;
  usedLength: number;
  rotated: boolean;
};

function createShelves(input: FreightEstimatorInput): Shelf[] {
  const effectiveLength = input.palletLength + input.overhangAllowance * 2;
  const effectiveWidth = input.palletWidth + input.overhangAllowance * 2;
  const orientations = [
    { boxLength: input.boxLength, boxWidth: input.boxWidth, rotated: false },
    { boxLength: input.boxWidth, boxWidth: input.boxLength, rotated: true }
  ];

  return orientations
    .map((orientation) => {
      const boxesAcross = Math.floor(effectiveLength / orientation.boxLength);

      return {
        ...orientation,
        depth: orientation.boxWidth,
        boxesAcross,
        usedLength: boxesAcross * orientation.boxLength
      };
    })
    .filter((shelf) => shelf.boxesAcross > 0 && shelf.depth <= effectiveWidth);
}

export function calculateLayerLayout(input: FreightEstimatorInput): PalletLayerLayout {
  const shelves = createShelves(input);
  const maxWidth = Math.floor(input.palletWidth + input.overhangAllowance * 2);

  if (shelves.length === 0) {
    const fallbackLength = Math.max(input.boxLength, input.palletLength);
    const fallbackWidth = Math.max(input.boxWidth, input.palletWidth);

    return {
      boxesPerLayer: 1,
      boxesPerRow: 1,
      rowsPerLayer: 1,
      footprintLength: fallbackLength,
      footprintWidth: fallbackWidth,
      overhangLength: Math.max(fallbackLength - input.palletLength, 0),
      overhangWidth: Math.max(fallbackWidth - input.palletWidth, 0),
      placements: [
        {
          id: 1,
          x: 0,
          y: 0,
          length: input.boxLength,
          width: input.boxWidth,
          rotated: false,
          layer: 1,
          palletIndex: 1
        }
      ]
    };
  }

  const dp: Array<{ count: number; shelves: Shelf[] }> = Array.from({ length: maxWidth + 1 }, () => ({
    count: 0,
    shelves: []
  }));

  // Dynamic shelf packing tries both carton orientations and allows controlled overhang.
  for (let width = 1; width <= maxWidth; width += 1) {
    for (const shelf of shelves) {
      const shelfDepth = Math.ceil(shelf.depth);
      if (shelfDepth <= width) {
        const previous = dp[width - shelfDepth];
        const candidateCount = previous.count + shelf.boxesAcross;
        if (candidateCount > dp[width].count) {
          dp[width] = {
            count: candidateCount,
            shelves: [...previous.shelves, shelf]
          };
        }
      }
    }
  }

  const best = dp[maxWidth];
  const placements: BoxPlacement[] = [];
  let y = 0;
  let id = 1;
  let footprintLength = 0;

  best.shelves.forEach((shelf) => {
    footprintLength = Math.max(footprintLength, shelf.usedLength);
    for (let column = 0; column < shelf.boxesAcross; column += 1) {
      placements.push({
        id,
        x: column * shelf.boxLength,
        y,
        length: shelf.boxLength,
        width: shelf.boxWidth,
        rotated: shelf.rotated,
        layer: 1,
        palletIndex: 1
      });
      id += 1;
    }
    y += shelf.depth;
  });

  const boxesPerRow = best.shelves.reduce((max, shelf) => Math.max(max, shelf.boxesAcross), 0);
  const footprintWidth = best.shelves.reduce((total, shelf) => total + shelf.depth, 0);
  const palletizedLength = Math.max(input.palletLength, footprintLength);
  const palletizedWidth = Math.max(input.palletWidth, footprintWidth);

  return {
    boxesPerLayer: best.count,
    boxesPerRow,
    rowsPerLayer: best.shelves.length,
    footprintLength: palletizedLength,
    footprintWidth: palletizedWidth,
    overhangLength: Math.max(palletizedLength - input.palletLength, 0),
    overhangWidth: Math.max(palletizedWidth - input.palletWidth, 0),
    placements
  };
}

function buildPalletSummaries(
  placements: BoxPlacement[],
  input: FreightEstimatorInput,
  footprint: Pick<PalletLayerLayout, "footprintLength" | "footprintWidth" | "overhangLength" | "overhangWidth">
): PalletSummary[] {
  const palletIndices = Array.from(new Set(placements.map((placement) => placement.palletIndex))).sort((a, b) => a - b);

  return palletIndices.map((palletIndex) => {
    const palletPlacements = placements.filter((placement) => placement.palletIndex === palletIndex);
    const boxCount = palletPlacements.length;
    const layers = Math.max(...palletPlacements.map((placement) => placement.layer));
    const palletizedHeight = Math.min(layers * input.boxHeight, input.maxPalletHeight);

    return {
      palletIndex,
      boxCount,
      layers,
      palletizedLength: footprint.footprintLength,
      palletizedWidth: footprint.footprintWidth,
      palletizedHeight,
      overhangLength: footprint.overhangLength,
      overhangWidth: footprint.overhangWidth,
      weightLbs: boxCount * input.boxWeight + input.palletWeight
    };
  });
}

export function calculatePalletPlan(input: FreightEstimatorInput): PalletPlan {
  const totalBoxes = Math.ceil(input.totalUnits / input.unitsPerBox);
  const layerLayout = calculateLayerLayout(input);
  const boxesPerLayer = Math.max(layerLayout.boxesPerLayer, 1);
  const maxStackableLayers = input.stackable ? Math.max(Math.floor(input.maxPalletHeight / input.boxHeight), 1) : 1;
  const layersPerPallet = Math.max(maxStackableLayers, 1);
  const boxesPerPallet = boxesPerLayer * layersPerPallet;
  const palletsRequired = Math.ceil(totalBoxes / boxesPerPallet);
  const rowsRequired = Math.ceil(totalBoxes / boxesPerLayer);

  const placements: BoxPlacement[] = [];
  let remaining = totalBoxes;
  let placementId = 1;

  for (let palletIndex = 1; palletIndex <= palletsRequired; palletIndex += 1) {
    for (let layer = 1; layer <= layersPerPallet && remaining > 0; layer += 1) {
      for (const placement of layerLayout.placements) {
        if (remaining <= 0) {
          break;
        }

        placements.push({
          ...placement,
          id: placementId,
          layer,
          palletIndex
        });
        placementId += 1;
        remaining -= 1;
      }
    }
  }

  const pallets = buildPalletSummaries(placements, input, layerLayout);
  const palletizedHeight = pallets.reduce((max, pallet) => Math.max(max, pallet.palletizedHeight), 0);

  return {
    totalBoxes,
    boxesPerLayer,
    boxesPerRow: boxesPerLayer,
    rowsRequired,
    rowsPerLayer: layerLayout.rowsPerLayer,
    layersPerPallet,
    palletsRequired,
    palletizedLength: layerLayout.footprintLength,
    palletizedWidth: layerLayout.footprintWidth,
    palletizedHeight,
    overhangLength: layerLayout.overhangLength,
    overhangWidth: layerLayout.overhangWidth,
    pallets,
    placements
  };
}
