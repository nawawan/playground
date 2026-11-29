import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  formatDuration,
  formatGain,
  formatKm,
  formatShortDate,
} from '../../model/domain/format';
import type { TrajectoryActivity } from '../../model/domain/types';
import { colors, radius } from '../theme/tokens';

type ActivityCardProps = {
  activity: TrajectoryActivity;
  onSelect: (activityId: string) => void;
  // Inside a travel card: tighter padding.
  nested?: boolean;
};

export const ActivityCard = ({
  activity,
  onSelect,
  nested = false,
}: ActivityCardProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={`${activity.title} を開く`}
    android_ripple={{ color: colors.rule }}
    onPress={() => onSelect(activity.id)}
    style={[styles.card, nested && styles.nested]}
  >
    <View style={styles.titleRow}>
      <View style={styles.dot} />
      <Text numberOfLines={1} style={styles.title}>
        {activity.title}
      </Text>
      <Text style={styles.date}>{formatShortDate(activity.date)}</Text>
    </View>
    <View style={styles.stats}>
      <Text style={styles.stat}>{formatKm(activity.km)}</Text>
      <Text style={styles.stat}>{formatGain(activity.gain)}</Text>
      <Text style={styles.stat}>{formatDuration(activity.duration)}</Text>
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.paper,
    borderColor: colors.rule,
    borderRadius: radius.card,
    borderWidth: 1,
    gap: 6,
    overflow: 'hidden',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  nested: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    backgroundColor: colors.accent,
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  title: {
    color: colors.ink,
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  date: {
    color: colors.inkSoft,
    fontSize: 11,
  },
  stats: {
    flexDirection: 'row',
    gap: 12,
    paddingLeft: 16,
  },
  stat: {
    color: colors.inkSoft,
    fontSize: 12,
  },
});
