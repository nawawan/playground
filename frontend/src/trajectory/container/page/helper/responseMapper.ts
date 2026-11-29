import type {
    ActivityResponse,
    PhotoResponse,
    TravelResponse,
} from "../../../../shared/types/trajectory";
import type { TrajectoryActivity, TrajectoryPhoto, Travel } from "../../../domain/types";

export const toTrajectoryActivity = (activity: ActivityResponse): TrajectoryActivity => ({
    id: activity.id,
    title: activity.name,
    type: "bike",
    subtitle: "",
    date: activity.start_time,
    km: activity.distance,
    gain: activity.elevation_gain,
    duration: activity.duration.toString(),
    note: "",
    color: "var(--accent)",
    center: activity.trajectory?.coordinates[0] ?? [1, 1],
    zoom: 1,
    track: activity.trajectory?.coordinates ?? [],
    elevation: activity.elevations ?? [],
    travelId: activity.travel_id ?? null,
    photos: [],
});

export const toTravel = (travel: TravelResponse): Travel => ({ id: travel.id, name: travel.name });

export const toTrajectoryPhoto = (photo: PhotoResponse): TrajectoryPhoto => ({
    id: photo.id,
    activityId: photo.activity_id,
    url: photo.url,
    thumbnailUrl: photo.thumbnail_url,
    distanceM: photo.distance_m,
    lng: photo.lng,
    lat: photo.lat,
    source: photo.position_source,
    takenAt: photo.taken_at,
    // Resolved against the track that is currently shown (see domain/photoPosition).
    at: null,
});
