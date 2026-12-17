export function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const [lat1, lng1] = a;
  const [lat2, lng2] = b;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function pointToSegmentDistanceMeters(
  p: [number, number],
  a: [number, number],
  b: [number, number]
): number {
  const toXY = (pt: [number, number], ref: [number, number]) => [
    (pt[1] - ref[1]) * 111_320 * Math.cos((ref[0] * Math.PI) / 180),
    (pt[0] - ref[0]) * 110_540,
  ];
  const [px, py] = toXY(p, a);
  const [ax, ay] = [0, 0];
  const [bx, by] = toXY(b, a);
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  const cx = ax + t * dx;
  const cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}