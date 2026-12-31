// Response shapes of the nawawan API. Mirrors frontend/src/shared/types/trajectory.ts.

export type LineString = {
  type: 'LineString';
  coordinates: [number, number][];
};

export type ActivityResponse = {
  // string: ids exceed Number.MAX_SAFE_INTEGER.
  id: string;
  name: string;
  distance: number;
  duration: number;
  elevation_gain: number;
  start_time: string;
  travel_id: string | null;
  trajectory: LineString | null;
  elevations: number[];
};

export type LodTrajectoryResponse = {
  activity_id: string;
  lod: number;
  trajectory: LineString;
  elevations?: number[];
};

export type TravelResponse = {
  id: string;
  name: string;
};

export type PhotoResponse = {
  id: string;
  activity_id: string;
  url: string;
  thumbnail_url: string;
  distance_m: number | null;
  lng: number | null;
  lat: number | null;
  position_source: 'time' | 'exif' | 'manual' | null;
  taken_at: string | null;
};

// One entry per uploaded file: either `photo` or `error` is set.
export type PhotoUploadItemResponse = {
  file_name: string;
  photo: PhotoResponse | null;
  error: string | null;
};

// Mobile BFF (frontend/src/backend/pages/mobile/api.ts).
export type MobileTokenResponse = {
  access_token: string;
  // unix seconds
  expires_at: number;
  email: string;
};

export type MobileMeResponse = {
  email: string;
  expires_at: number;
};
