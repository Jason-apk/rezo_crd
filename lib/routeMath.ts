export interface PreparedRoute {
  coords: [number, number][];
  cumDistances: number[];
  totalLength: number;
}

export function getDistanceMeters(
  lon1: number,
  lat1: number,
  lon2: number,
  lat2: number,
): number {
  const R = 6371e3;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function calculateBearing(
  lon1: number,
  lat1: number,
  lon2: number,
  lat2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const dLambda = toRad(lon2 - lon1);
  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function prepareRoute(
  points: { lat: number; lon: number; ordre: number }[],
): PreparedRoute {
  const sorted = [...points].sort((a, b) => a.ordre - b.ordre);
  const coords: [number, number][] = sorted.map((s) => [s.lon, s.lat]);
  const cumDistances: number[] = new Array(coords.length).fill(0);
  let total = 0;

  for (let i = 1; i < coords.length; i++) {
    total += getDistanceMeters(
      coords[i - 1][0],
      coords[i - 1][1],
      coords[i][0],
      coords[i][1],
    );
    cumDistances[i] = total;
  }

  return { coords, cumDistances, totalLength: total };
}

export function pointAt(
  route: PreparedRoute,
  frac: number,
): { coord: [number, number]; bearing: number } {
  if (route.coords.length === 0) return { coord: [1.2, 6.15], bearing: 0 };
  if (route.coords.length === 1 || route.totalLength === 0)
    return { coord: route.coords[0], bearing: 0 };

  const clamped = Math.min(Math.max(frac, 0), 1);
  const targetDist = clamped * route.totalLength;

  let low = 0;
  let high = route.cumDistances.length - 1;
  while (low < high - 1) {
    const mid = (low + high) >> 1;
    if (route.cumDistances[mid] <= targetDist) low = mid;
    else high = mid;
  }

  const segStart = route.cumDistances[low];
  const segEnd = route.cumDistances[high];
  const segLen = segEnd - segStart;
  const t = segLen > 0 ? (targetDist - segStart) / segLen : 0;

  const p1 = route.coords[low];
  const p2 = route.coords[high];
  const lon = p1[0] + (p2[0] - p1[0]) * t;
  const lat = p1[1] + (p2[1] - p1[1]) * t;

  const lookAheadFrac = Math.min(
    1,
    clamped + 25 / Math.max(1, route.totalLength),
  );
  const lookAheadDist = lookAheadFrac * route.totalLength;
  let lLow = low;
  while (
    lLow < route.cumDistances.length - 2 &&
    route.cumDistances[lLow + 1] < lookAheadDist
  )
    lLow++;
  const lStart = route.cumDistances[lLow];
  const lEnd = route.cumDistances[lLow + 1];
  const lT = lEnd > lStart ? (lookAheadDist - lStart) / (lEnd - lStart) : 0;
  const lp1 = route.coords[lLow];
  const lp2 = route.coords[lLow + 1];
  const lookLon = lp1[0] + (lp2[0] - lp1[0]) * lT;
  const lookLat = lp1[1] + (lp2[1] - lp1[1]) * lT;

  const bearing =
    getDistanceMeters(lon, lat, lookLon, lookLat) > 1
      ? calculateBearing(lon, lat, lookLon, lookLat)
      : calculateBearing(p1[0], p1[1], p2[0], p2[1]);

  return { coord: [lon, lat], bearing };
}

export function mapStopsToRoute(
  stops: { id: string; name: string; lat: number; lon: number }[],
  route: PreparedRoute,
): { id: string; name: string; lat: number; lon: number; frac: number }[] {
  return stops.map((stop) => {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < route.coords.length; i++) {
      const d = getDistanceMeters(
        stop.lon,
        stop.lat,
        route.coords[i][0],
        route.coords[i][1],
      );
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const frac =
      route.totalLength > 0
        ? route.cumDistances[bestIdx] / route.totalLength
        : 0;
    return { ...stop, frac };
  });
}

export function computeEtaToStop(
  busFrac: number,
  targetStopFrac: number,
  totalLength: number,
): { minutes: number | null; statusText: string; isPassed: boolean } {
  const diffFrac = targetStopFrac - busFrac;
  if (diffFrac < -0.015)
    return { minutes: null, statusText: "Passé", isPassed: true };
  if (diffFrac <= 0.008)
    return { minutes: 0, statusText: "À l'arrêt", isPassed: false };
  const metersRemaining = diffFrac * totalLength;
  const avgSpeedMps = 7.5;
  const mins = Math.max(1, Math.round(metersRemaining / avgSpeedMps / 60));
  return { minutes: mins, statusText: `${mins} min`, isPassed: false };
}

export function lerpAngle(
  current: number,
  target: number,
  factor: number,
): number {
  const diff = ((target - current + 540) % 360) - 180;
  return (current + diff * factor + 360) % 360;
}
