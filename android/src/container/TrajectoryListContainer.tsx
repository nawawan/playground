import type { AuthSession } from '../viewmodel/useAuthSession';
import type { TrajectoryCatalog } from '../viewmodel/useTrajectoryCatalog';
import { useTrajectoryListViewModel } from '../viewmodel/useTrajectoryListViewModel';
import { TrajectoryListScreen } from '../view/screens/TrajectoryListScreen';

type TrajectoryListContainerProps = {
  catalog: TrajectoryCatalog;
  auth: AuthSession;
  onOpenActivity: (activityId: string) => void;
  onOpenTravel: (travelId: string) => void;
};

export const TrajectoryListContainer = (props: TrajectoryListContainerProps) => (
  <TrajectoryListScreen {...useTrajectoryListViewModel(props)} />
);
