import { useEffect, useMemo, useState } from 'react';

import { formatDate, formatPeriod } from '../model/domain/format';
import { clamp, elevationAt, pointAt } from '../model/domain/geo';
import { withPhotos } from '../model/domain/photoPosition';
import { composeTravel, summarizeTravel } from '../model/domain/travel';
import { photoPicker, type PhotoPicker } from '../model/device/photoPicker';
import { UnauthorizedError } from '../model/repository/trajectoryRepository';
import type {
  CameraTimeZone,
  LngLat,
  PhotoUploadStatus,
  LodOverride,
  TrajectoryActivity,
  TrajectoryPhoto,
  TrajectorySelection,
} from '../model/domain/types';
import type { AuthSession } from './useAuthSession';
import type { TrajectoryCatalog } from './useTrajectoryCatalog';

export type TrajectoryDetailViewState = {
  // null when the selected activity / travel no longer exists
  activity: TrajectoryActivity | null;
  isTravel: boolean;
  // "2026.08.30", or "05.10–05.11" for a travel
  when: string;
  // one line per day of a travel, a single line otherwise
  segments: LngLat[][];
  // the detailed track is being fetched (the base track is shown meanwhile)
  refining: boolean;
  here: number;
  hereLngLat: LngLat | null;
  // meters
  hereElevation: number;
  // km from the start
  hereKm: number;
  minElevation: number;
  maxElevation: number;
  placedPhotos: (TrajectoryPhoto & { lngLat: LngLat })[];
  activePhotoId: string | null;
  onHereChange: (here: number) => void;
  onSelectPhoto: (photoId: string) => void;
  onBack: () => void;
  // Signed in and showing a single activity (photos belong to one activity).
  canUpload: boolean;
  // Signed out: uploading is offered after signing in.
  canSignInToUpload: boolean;
  timeZone: CameraTimeZone;
  photoUpload: PhotoUploadStatus;
  onTimeZoneChange: (timeZone: CameraTimeZone) => void;
  onUploadPhotos: () => void;
  onSignIn: () => void;
};

type Params = {
  catalog: TrajectoryCatalog;
  auth: AuthSession;
  selection: TrajectorySelection;
  onBack: () => void;
  picker?: PhotoPicker;
};

export const useTrajectoryDetailViewModel = ({
  catalog,
  auth,
  selection,
  onBack,
  picker = photoPicker,
}: Params): TrajectoryDetailViewState => {
  const { activities, travels, photos, repository } = catalog;
  const [override, setOverride] = useState<LodOverride | null>(null);
  const [refining, setRefining] = useState(false);
  const [here, setHere] = useState(0);
  const [activePhotoId, setActivePhotoId] = useState<string | null>(null);
  const [timeZone, setTimeZone] = useState<CameraTimeZone>('JST');
  const [photoUpload, setPhotoUpload] = useState<PhotoUploadStatus>({
    uploading: false,
    failures: [],
  });

  const singleId = selection.kind === 'activity' ? selection.activityId : null;

  // A single activity is redrawn with its detailed (LOD 3) track, like on the web.
  useEffect(() => {
    setOverride(null);
    if (singleId === null) {
      return;
    }
    const controller = new AbortController();
    setRefining(true);
    repository
      .fetchDetailedTrack(singleId, controller.signal)
      .then(setOverride)
      .catch(e => {
        if (!controller.signal.aborted) {
          console.warn('[trajectory] failed to fetch detailed track', e);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setRefining(false);
        }
      });
    return () => controller.abort();
  }, [singleId, repository]);

  const { activity, endDate } = useMemo(() => {
    if (selection.kind === 'activity') {
      const base = activities.find(item => item.id === selection.activityId);
      if (!base) {
        return { activity: null, endDate: null };
      }
      const shown =
        override === null
          ? base
          : {
              ...base,
              track: override.track,
              elevation: override.elevation ?? base.elevation,
            };
      return { activity: withPhotos(shown, photos), endDate: null };
    }
    const travel = travels.find(item => item.id === selection.travelId);
    const children = activities
      .filter(item => item.travelId === selection.travelId)
      .map(item => withPhotos(item, photos));
    if (!travel || children.length === 0) {
      return { activity: null, endDate: null };
    }
    return {
      activity: composeTravel(travel, children),
      endDate: summarizeTravel(children).endDate,
    };
  }, [selection, activities, travels, photos, override]);

  const elevation = activity?.elevation ?? [];
  const track = activity?.track ?? [];
  const isTravel = activity?.segments !== undefined;

  const placedPhotos = (activity?.photos ?? []).flatMap(photo =>
    photo.at === null ? [] : [{ ...photo, lngLat: pointAt(track, photo.at) }],
  );

  const canUpload = auth.status === 'signedIn' && singleId !== null;

  const uploadPhotos = async () => {
    if (!canUpload || singleId === null || photoUpload.uploading) {
      return;
    }
    const images = await picker.pickImages();
    if (images.length === 0) {
      return;
    }
    setPhotoUpload({ uploading: true, failures: [] });
    const failures: PhotoUploadStatus['failures'] = [];
    for (const image of images) {
      try {
        const result = await repository.uploadPhoto(singleId, image, timeZone);
        if (result.ok) {
          catalog.putPhoto(result.photo);
        } else {
          failures.push({ fileName: image.fileName, reason: result.reason });
        }
      } catch (e) {
        if (e instanceof UnauthorizedError) {
          // The session expired or this account may not upload: stop here.
          auth.markSignedOut();
          failures.push({
            fileName: image.fileName,
            reason: 'ログインし直してください',
          });
          break;
        }
        console.warn('[trajectory] failed to upload photo', e);
        failures.push({
          fileName: image.fileName,
          reason: 'アップロードに失敗しました',
        });
      }
    }
    setPhotoUpload({ uploading: false, failures });
  };

  return {
    activity,
    isTravel,
    when:
      activity === null
        ? ''
        : endDate !== null
        ? formatPeriod(activity.date, endDate)
        : formatDate(activity.date),
    segments: activity?.segments ?? (track.length > 0 ? [track] : []),
    refining,
    here,
    hereLngLat: track.length > 0 ? pointAt(track, here) : null,
    hereElevation: Math.round(elevationAt(elevation, here)),
    hereKm: ((activity?.km ?? 0) / 1000) * here,
    minElevation: elevation.length > 0 ? Math.round(Math.min(...elevation)) : 0,
    maxElevation: elevation.length > 0 ? Math.round(Math.max(...elevation)) : 0,
    placedPhotos,
    activePhotoId,
    onHereChange: next => setHere(clamp(next)),
    onSelectPhoto: photoId => {
      setActivePhotoId(photoId);
      const photo = placedPhotos.find(item => item.id === photoId);
      if (photo?.at != null) {
        setHere(photo.at);
      }
    },
    onBack,
    canUpload,
    canSignInToUpload: auth.status === 'signedOut' && singleId !== null,
    timeZone,
    photoUpload,
    onTimeZoneChange: setTimeZone,
    onUploadPhotos: () => {
      uploadPhotos();
    },
    onSignIn: auth.signIn,
  };
};
