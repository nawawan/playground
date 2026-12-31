import { useMemo, useState } from 'react';

import { buildYearGroups, type YearGroup } from '../model/domain/entries';
import type { LngLat } from '../model/domain/types';
import type { Identity } from '../model/domain/types';
import type { AuthSession, AuthStatus } from './useAuthSession';
import type { CatalogStatus, TrajectoryCatalog } from './useTrajectoryCatalog';

export type OverviewTrack = { id: string; coordinates: LngLat[] };

export type TrajectoryListViewState = {
  status: CatalogStatus;
  refreshing: boolean;
  yearGroups: YearGroup[];
  // every activity, for the overview map
  overviewTracks: OverviewTrack[];
  totalActivities: number;
  // meters
  totalDistance: number;
  isYearOpen: (year: number) => boolean;
  isTravelExpanded: (travelId: string) => boolean;
  onToggleYear: (year: number) => void;
  onToggleTravel: (travelId: string) => void;
  onSelectActivity: (activityId: string) => void;
  onSelectTravel: (travelId: string) => void;
  onRefresh: () => void;
  authStatus: AuthStatus;
  identity: Identity | null;
  signInFailed: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
};

type Params = {
  catalog: TrajectoryCatalog;
  auth: AuthSession;
  onOpenActivity: (activityId: string) => void;
  onOpenTravel: (travelId: string) => void;
};

export const useTrajectoryListViewModel = ({
  catalog,
  auth,
  onOpenActivity,
  onOpenTravel,
}: Params): TrajectoryListViewState => {
  const { activities, travels } = catalog;
  // Years are open unless closed by hand; travels are closed unless opened.
  const [closedYears, setClosedYears] = useState<ReadonlySet<number>>(
    new Set(),
  );
  const [expandedTravels, setExpandedTravels] = useState<ReadonlySet<string>>(
    new Set(),
  );

  const yearGroups = useMemo(
    () => buildYearGroups(activities, travels),
    [activities, travels],
  );

  const overviewTracks = useMemo(
    () =>
      activities
        .filter(activity => activity.track.length > 1)
        .map(activity => ({ id: activity.id, coordinates: activity.track })),
    [activities],
  );

  const toggle = <T>(set: ReadonlySet<T>, value: T): ReadonlySet<T> => {
    const next = new Set(set);
    if (next.has(value)) {
      next.delete(value);
    } else {
      next.add(value);
    }
    return next;
  };

  return {
    status: catalog.status,
    refreshing: catalog.refreshing,
    yearGroups,
    overviewTracks,
    totalActivities: activities.length,
    totalDistance: activities.reduce((sum, activity) => sum + activity.km, 0),
    isYearOpen: year => !closedYears.has(year),
    isTravelExpanded: travelId => expandedTravels.has(travelId),
    onToggleYear: year => setClosedYears(prev => toggle(prev, year)),
    onToggleTravel: travelId =>
      setExpandedTravels(prev => toggle(prev, travelId)),
    onSelectActivity: onOpenActivity,
    onSelectTravel: onOpenTravel,
    onRefresh: catalog.reload,
    authStatus: auth.status,
    identity: auth.identity,
    signInFailed: auth.signInFailed,
    onSignIn: auth.signIn,
    onSignOut: auth.signOut,
  };
};
