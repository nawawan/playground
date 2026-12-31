import { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';

import type { TrajectorySelection } from '../model/domain/types';

// Two screens only (list -> detail), so a stack library is not needed:
// the selection is the navigation state, and the hardware back button clears it.
export const useTrajectoryNavigation = () => {
  const [selection, setSelection] = useState<TrajectorySelection | null>(null);

  useEffect(() => {
    if (selection === null) {
      return;
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        setSelection(null);
        return true;
      },
    );
    return () => subscription.remove();
  }, [selection]);

  return {
    selection,
    openActivity: (activityId: string) =>
      setSelection({ kind: 'activity', activityId }),
    openTravel: (travelId: string) =>
      setSelection({ kind: 'travel', travelId }),
    back: () => setSelection(null),
  };
};
