const ZIP3_CENTROIDS: Record<string, [number, number]> = {
  "201": [38.75, -77.48],
  "606": [41.88, -87.63],
  "802": [39.74, -104.99],
  "800": [39.73, -104.83],
  "900": [34.05, -118.24],
  "752": [32.78, -96.8],
  "303": [33.75, -84.39],
  "981": [47.61, -122.33],
  "100": [40.75, -73.99],
  "331": [25.76, -80.19]
};

const ZIP_DIGIT_CENTROID: Record<string, [number, number]> = {
  "0": [41.8, -72.5],
  "1": [40.7, -74.0],
  "2": [38.9, -77.0],
  "3": [33.7, -84.4],
  "4": [39.1, -84.5],
  "5": [32.8, -96.8],
  "6": [41.88, -87.63],
  "7": [29.76, -95.37],
  "8": [39.74, -104.99],
  "9": [34.05, -118.24]
};

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function haversineMiles(from: [number, number], to: [number, number]) {
  const [lat1, lon1] = from;
  const [lat2, lon2] = to;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;

  return 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getZipCentroid(zip: string): [number, number] {
  const zip3 = zip.slice(0, 3);
  return ZIP3_CENTROIDS[zip3] ?? ZIP_DIGIT_CENTROID[zip[0]] ?? [39.8, -98.6];
}

/** Road distance estimate between two US ZIP codes. */
export function estimateLaneMiles(originZip: string, destinationZip: string): number {
  const straightLine = haversineMiles(getZipCentroid(originZip), getZipCentroid(destinationZip));
  return Math.round(Math.min(2800, Math.max(75, straightLine * 1.18)));
}

export function estimateTransitDays(miles: number): number {
  return Math.max(1, Math.ceil(miles / 420) + 1);
}

function addBusinessDays(startDate: string, days: number): string {
  const date = new Date(`${startDate}T12:00:00`);
  let remaining = days;

  while (remaining > 0) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) {
      remaining -= 1;
    }
  }

  return date.toISOString().slice(0, 10);
}

export function estimateDeliveryDate(pickupDate: string, transitDays: number): string {
  return addBusinessDays(pickupDate, transitDays);
}
