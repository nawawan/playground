import { useCallback, useEffect, useState } from 'react';

import {
  trajectoryRepository,
  type TrajectoryRepository,
} from '../model/repository/trajectoryRepository';
import type {
  TrajectoryActivity,
  TrajectoryPhoto,
  Travel,
} from '../model/domain/types';

export type CatalogStatus = 'loading' | 'error' | 'empty' | 'ready';

export type TrajectoryCatalog = {
  status: CatalogStatus;
  refreshing: boolean;
  activities: TrajectoryActivity[];
  travels: Travel[];
  photos: TrajectoryPhoto[];
  repository: TrajectoryRepository;
  reload: () => void;
  // Adds or replaces a photo (after an upload).
  putPhoto: (photo: TrajectoryPhoto) => void;
};

// Everything the list and the detail screens read: loaded once, shared by both.
export const useTrajectoryCatalog = (
  repository: TrajectoryRepository = trajectoryRepository,
): TrajectoryCatalog => {
  const [activities, setActivities] = useState<TrajectoryActivity[]>([]);
  const [travels, setTravels] = useState<Travel[]>([]);
  const [photos, setPhotos] = useState<TrajectoryPhoto[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      // Travels and photos only decorate the activities; the list still works without them.
      const [nextActivities, nextTravels, nextPhotos] = await Promise.all([
        repository.fetchActivities(),
        repository.fetchTravels().catch(() => []),
        repository.fetchPhotos().catch(() => []),
      ]);
      setActivities(nextActivities);
      setTravels(nextTravels);
      setPhotos(nextPhotos);
    } catch (e) {
      console.warn('[trajectory] failed to load activities', e);
      setFailed(true);
    } finally {
      setLoaded(true);
    }
  }, [repository]);

  useEffect(() => {
    load();
  }, [load]);

  const reload = useCallback(() => {
    setRefreshing(true);
    load().finally(() => setRefreshing(false));
  }, [load]);

  const status: CatalogStatus = !loaded
    ? 'loading'
    : failed
    ? 'error'
    : activities.length === 0
    ? 'empty'
    : 'ready';

  return {
    status,
    refreshing,
    activities,
    travels,
    photos,
    repository,
    reload,
    putPhoto: useCallback(
      (photo: TrajectoryPhoto) =>
        setPhotos(prev => [...prev.filter(item => item.id !== photo.id), photo]),
      [],
    ),
  };
};
