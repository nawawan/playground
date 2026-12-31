import type { TrajectorySelection } from '../model/domain/types';
import type { AuthSession } from '../viewmodel/useAuthSession';
import type { TrajectoryCatalog } from '../viewmodel/useTrajectoryCatalog';
import { useTrajectoryDetailViewModel } from '../viewmodel/useTrajectoryDetailViewModel';
import { TrajectoryDetailScreen } from '../view/screens/TrajectoryDetailScreen';

type TrajectoryDetailContainerProps = {
  catalog: TrajectoryCatalog;
  auth: AuthSession;
  selection: TrajectorySelection;
  onBack: () => void;
};

export const TrajectoryDetailContainer = (
  props: TrajectoryDetailContainerProps,
) => <TrajectoryDetailScreen {...useTrajectoryDetailViewModel(props)} />;
