// API (Worker の backend/ と trajectory feature) で共有するレスポンス型。
// feature のドメイン型には依存させない (変換は trajectory/container/page/helper/responseMapper.ts)。

export type PhotoPositionSource = "time" | "exif" | "manual";

export type LineString = {
  type: "LineString";
  coordinates: [number, number][];
}


export type ActivityResponse = {
    // string: ids exceed Number.MAX_SAFE_INTEGER, so a JSON number would be rounded.
    id: string;
    name: string;
    distance: number;
    duration: number;
    elevation_gain: number;
    start_time: string;
    // null for a standalone activity. string: ids exceed Number.MAX_SAFE_INTEGER.
    travel_id: string | null;
    trajectory:  LineString | null;
    elevations: number[];
};

// A trajectory of one activity at one LOD level. `elevations` is only present
// for the single-activity endpoint (GET /api/activities/{id}/trajectory).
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
    // Meters from the start of the activity. null while the photo is not placed.
    distance_m: number | null;
    lng: number | null;
    lat: number | null;
    position_source: PhotoPositionSource | null;
    taken_at: string | null;
};

// One entry per uploaded file: either `photo` or `error` is set.
export type PhotoUploadItemResponse = {
    file_name: string;
    photo: PhotoResponse | null;
    error: string | null;
};
