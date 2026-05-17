export function inchesToCubicFeet(length: number, width: number, height: number) {
  return (length * width * height) / 1728;
}

export function calculateDensity(totalWeightLbs: number, cubicFeet: number) {
  if (cubicFeet <= 0) {
    return 0;
  }

  return totalWeightLbs / cubicFeet;
}
