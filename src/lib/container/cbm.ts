/** Convert inches to cubic meters (CBM) for freight and warehouse planning. */
export function inchesToCbm(length: number, width: number, height: number) {
  const cubicInches = length * width * height;
  return cubicInches * 0.0000163871;
}

export function inchesToCubicFeet(length: number, width: number, height: number) {
  return (length * width * height) / 1728;
}
