import { Pressable, StyleSheet, Text } from 'react-native';

import { formatKm } from '../../model/domain/format';
import { colors } from '../theme/tokens';

type YearHeaderProps = {
  year: number;
  open: boolean;
  activityCount: number;
  // meters
  distance: number;
  onToggle: (year: number) => void;
};

export const YearHeader = ({
  year,
  open,
  activityCount,
  distance,
  onToggle,
}: YearHeaderProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ expanded: open }}
    onPress={() => onToggle(year)}
    style={styles.root}
  >
    <Text style={styles.chevron}>{open ? '▾' : '▸'}</Text>
    <Text style={styles.year}>{year}</Text>
    <Text style={styles.summary}>
      {activityCount} activities · {formatKm(distance)}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    backgroundColor: colors.paper,
    borderBottomColor: colors.rule,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 4,
    paddingVertical: 12,
  },
  chevron: {
    color: colors.inkSoft,
    fontSize: 10,
  },
  year: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
  },
  summary: {
    color: colors.inkSoft,
    fontSize: 12,
    marginLeft: 'auto',
  },
});
