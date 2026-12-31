import type { BoundingBox, LngLat } from './types';

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

// Elevation at position t (0..1) along the chart, linearly interpolated.
export const elevationAt = (elevation: number[], t: number): number => {
  if (elevation.length === 0) {
    return 0;
  }
  if (t <= 0) {
    return elevation[0];
  }
  if (t >= 1) {
    return elevation[elevation.length - 1];
  }
  const scaled = t * (elevation.length - 1);
  const index = Math.floor(scaled);
  const local = scaled - index;
  return elevation[index] + (elevation[index + 1] - elevation[index]) * local;
};

// Point at position t (0..1) along the track, by vertex index.
export const pointAt = (track: LngLat[], t: number): LngLat => {
  if (track.length === 0) {
    return [0, 0];
  }
  if (t <= 0) {
    return track[0];
  }
  if (t >= 1) {
    return track[track.length - 1];
  }
  const scaled = t * (track.length - 1);
  const index = Math.floor(scaled);
  const local = scaled - index;
  const a = track[index];
  const b = track[index + 1];
  return [a[0] + (b[0] - a[0]) * local, a[1] + (b[1] - a[1]) * local];
};

// null when there is no point at all.
export const boundsOf = (tracks: LngLat[][]): BoundingBox | null => {
  const points = tracks.flat();
  if (points.length === 0) {
    return null;
  }
  let [west, south] = points[0];
  let [east, north] = points[0];
  for (const [lng, lat] of points) {
    west = Math.min(west, lng);
    east = Math.max(east, lng);
    south = Math.min(south, lat);
    north = Math.max(north, lat);
  }
  return [west, south, east, north];
};
