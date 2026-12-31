import type {
  ActivityResponse,
  LodTrajectoryResponse,
  PhotoResponse,
  PhotoUploadItemResponse,
  TravelResponse,
} from './apiTypes';
import { API_BASE_URL, DETAILED_LOD } from './config';
import { sessionStore } from './sessionStore';
import {
  toLodOverride,
  toTrajectoryActivity,
  toTrajectoryPhoto,
  toTravel,
} from './mapper';
import type {
  CameraTimeZone,
  LocalImage,
  LodOverride,
  TrajectoryActivity,
  TrajectoryPhoto,
  Travel,
} from '../domain/types';

const getJson = async <T>(path: string, signal?: AbortSignal): Promise<T> => {
  const res = await fetch(`${API_BASE_URL}${path}`, { signal });
  if (!res.ok) {
    throw new Error(`GET ${path} failed: ${res.status}`);
  }
  return (await res.json()) as T;
};

export type PhotoUploadResult =
  | { ok: true; photo: TrajectoryPhoto }
  | { ok: false; reason: string };

export class UnauthorizedError extends Error {}

export type TrajectoryRepository = {
  fetchActivities: () => Promise<TrajectoryActivity[]>;
  fetchTravels: () => Promise<Travel[]>;
  fetchPhotos: () => Promise<TrajectoryPhoto[]>;
  fetchDetailedTrack: (
    activityId: string,
    signal?: AbortSignal,
  ) => Promise<LodOverride>;
  // One photo per request (Cloud Run rejects requests over 32MB). Needs sign-in.
  uploadPhoto: (
    activityId: string,
    image: LocalImage,
    timeZone: CameraTimeZone,
  ) => Promise<PhotoUploadResult>;
};

export const trajectoryRepository: TrajectoryRepository = {
  fetchActivities: async () =>
    (await getJson<ActivityResponse[]>('/api/activities')).map(
      toTrajectoryActivity,
    ),
  fetchTravels: async () =>
    (await getJson<TravelResponse[]>('/api/travels')).map(toTravel),
  fetchPhotos: async () =>
    (await getJson<PhotoResponse[]>('/api/photos')).map(toTrajectoryPhoto),
  fetchDetailedTrack: async (activityId, signal) =>
    toLodOverride(
      await getJson<LodTrajectoryResponse>(
        `/api/activities/${encodeURIComponent(
          activityId,
        )}/trajectory?lod=${DETAILED_LOD}`,
        signal,
      ),
    ),
  uploadPhoto: async (activityId, image, timeZone) => {
    const session = await sessionStore.load();
    if (!session) {
      throw new UnauthorizedError('upload photo: no session');
    }
    const form = new FormData();
    form.append('time_zone', timeZone);
    // React Native's FormData takes a file as { uri, name, type }.
    form.append('image', {
      uri: image.uri,
      name: image.fileName,
      type: image.mimeType,
    } as unknown as Blob);
    // Through the mobile BFF, which forwards the user's Access JWT to the backend.
    const res = await fetch(
      `${API_BASE_URL}/api/mobile/activities/${encodeURIComponent(
        activityId,
      )}/photos`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.accessToken}` },
        body: form,
      },
    );
    if (res.status === 401 || res.status === 403) {
      throw new UnauthorizedError(`upload photo: ${res.status}`);
    }
    if (!res.ok) {
      throw new Error(`upload photo failed: ${res.status}`);
    }
    const [item] = (await res.json()) as PhotoUploadItemResponse[];
    if (item?.photo) {
      return { ok: true, photo: toTrajectoryPhoto(item.photo) };
    }
    return { ok: false, reason: item?.error ?? 'no result' };
  },
};
