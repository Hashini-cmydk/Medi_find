export function getCityFromLocation(location) {
  const parts = location
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  return parts.at(-1) ?? location.trim();
}

export function getDirectionsUrl(location) {
  const [longitude, latitude] = location.coordinates;
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
}

