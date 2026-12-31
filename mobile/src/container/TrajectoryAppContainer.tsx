import type { TrajectorySelection } from '../model/domain/types';
import { useAuthSession } from '../viewmodel/useAuthSession';
import { useTrajectoryCatalog } from '../viewmodel/useTrajectoryCatalog';
import { useTrajectoryNavigation } from '../viewmodel/useTrajectoryNavigation';
import { TrajectoryDetailContainer } from './TrajectoryDetailContainer';
import { TrajectoryListContainer } from './TrajectoryListContainer';

const selectionKey = (selection: TrajectorySelection) =>
  selection.kind === 'activity'
    ? `activity:${selection.activityId}`
    : `travel:${selection.travelId}`;

export const TrajectoryAppContainer = () => {
  const catalog = useTrajectoryCatalog();
  const auth = useAuthSession();
  const { selection, openActivity, openTravel, back } =
    useTrajectoryNavigation();

  return (
    <>
      {selection === null ? (
    <TrajectoryListContainer
      auth={auth}
      catalog={catalog}
      onOpenActivity={openActivity}
      onOpenTravel={openTravel}
    />
  ) : (
    // Keyed so that the scrub position etc. start over for every selection.
    <TrajectoryDetailContainer
      auth={auth}
      catalog={catalog}
      key={selectionKey(selection)}
      onBack={back}
      selection={selection}
    />
      )}
    </>
  );
};
