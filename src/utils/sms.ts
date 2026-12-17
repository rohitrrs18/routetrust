export function buildSmsUri(phone: string, body: string): string {
  // iOS uses &body=, Android uses ?body=. sms: handles both reasonably.
  const sep = /iPhone|iPad|iPod/.test(navigator.userAgent) ? '&' : '?';
  return `sms:${encodeURIComponent(phone)}${sep}body=${encodeURIComponent(body)}`;
}

export function buildLocationSmsBody(args: {
  name: string;
  lat?: number | null;
  lng?: number | null;
  journeyUrl?: string;
  timestamp?: string;
}): string {
  const lines = [`${args.name} shared a location via RouteTrust.`];
  if (args.lat != null && args.lng != null) {
    lines.push(`Lat: ${args.lat.toFixed(5)}, Lng: ${args.lng.toFixed(5)}`);
    lines.push(`Map: https://www.openstreetmap.org/?mlat=${args.lat}&mlon=${args.lng}#map=17/${args.lat}/${args.lng}`);
  }
  if (args.journeyUrl) lines.push(`Journey: ${args.journeyUrl}`);
  if (args.timestamp) lines.push(`At: ${args.timestamp}`);
  lines.push('(Sent manually — browser cannot auto-send SMS.)');
  return lines.join('\n');
}