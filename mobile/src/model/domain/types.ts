// Domain types of the trajectory feature. Ported from
// frontend/src/trajectory/domain/types.ts (read-only subset: no admin types).

export type LngLat = [number, number];

export type PhotoPositionSource = 'time' | 'exif' | 'manual';

export type TrajectoryPhoto = {
  id: string;
  activityId: string;
  url: string;
  thumbnailUrl: string;
  // Meters from the start of the activity; null while the photo is not placed.
  distanceM: number | null;
  lng: number | null;
  lat: number | null;
  source: PhotoPositionSource | null;
  takenAt: string | null;
  // Position along the elevation chart (0..1) of the shown track; null while not placed.
  at: number | null;
};

// A trip made of several activities. Only the name is stored; the rest is derived.
export type Travel = {
  id: string;
  name: string;
};

export type TrajectoryActivity = {
  id: string;
  title: string;
  date: string;
  // meters
  km: number;
  // meters
  gain: number;
  // minutes as a string ("307")
  duration: string;
  track: LngLat[];
  // A travel draws one line per day. `track` is their concatenation.
  segments?: LngLat[][];
  elevation: number[];
  // null for a standalone activity.
  travelId: string | null;
  photos: TrajectoryPhoto[];
};

// What the detail screen shows: one activity, or one travel.
export type TrajectorySelection =
  | { kind: 'activity'; activityId: string }
  | { kind: 'travel'; travelId: string };

// Higher-detail replacement for an activity's base track.
export type LodOverride = {
  track: LngLat[];
  elevation?: number[];
};

// west, south, east, north
export type BoundingBox = [number, number, number, number];

// The time zone the camera clock was set to; used for photos whose EXIF has no offset.
export type CameraTimeZone = 'JST' | 'UTC';

// An image picked on the device, ready to be uploaded.
export type LocalImage = {
  uri: string;
  fileName: string;
  mimeType: string;
};

export type PhotoUploadStatus = {
  uploading: boolean;
  // files that could not be stored, with the reason
  failures: { fileName: string; reason: string }[];
};

// Who is signed in through Cloudflare Access.
export type Identity = {
  email: string;
  name: string | null;
};
