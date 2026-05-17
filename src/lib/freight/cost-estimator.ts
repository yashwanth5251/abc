export function estimatePlaceholderCost(totalWeight: number, freightClass: number, palletsRequired: number) {
  const base = 185;
  const weightCharge = totalWeight * 0.42;
  const classMultiplier = 1 + Math.max(freightClass - 70, 0) / 350;
  const palletCharge = palletsRequired * 35;
  const midpoint = (base + weightCharge + palletCharge) * classMultiplier;

  return {
    low: Math.round(midpoint * 0.85),
    high: Math.round(midpoint * 1.25)
  };
}
