const EARTH_RADIUS_M = 6_371_008.8;
const toRad = (deg: number) => (deg * Math.PI) / 180;

export interface LatLng {
  lat: number;
  lng: number;
}

/** Great-circle distance in metres. */
export function haversineMeters(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * True when a reported position falls inside a geofence. The reported GPS accuracy
 * widens the fence a little (capped) so that honest readings near the edge pass.
 */
export function withinGeofence(pos: LatLng, center: LatLng, radiusM: number, accuracyM = 0): boolean {
  const slack = Math.min(Math.max(accuracyM, 0), 150);
  return haversineMeters(pos, center) <= radiusM + slack;
}

export function formatDistance(meters: number, locale: "tr" | "en"): string {
  if (meters < 950) return `${Math.round(meters / 10) * 10} m`;
  const km = meters / 1000;
  const digits = km < 10 ? 1 : 0;
  return `${km.toLocaleString(locale === "tr" ? "tr-TR" : "en-GB", { maximumFractionDigits: digits, minimumFractionDigits: digits })} km`;
}

/** Sum of straight-line legs through a list of points, in metres. */
export function pathLengthMeters(points: LatLng[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += haversineMeters(points[i - 1], points[i]);
  return total;
}
