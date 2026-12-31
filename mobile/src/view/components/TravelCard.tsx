import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ListEntry } from '../../model/domain/entries';
import { formatGain, formatKm, formatPeriod } from '../../model/domain/format';
import { colors, radius } from '../theme/tokens';
import { ActivityCard } from './ActivityCard';
import { TravelTag } from './TravelTag';

type TravelEntry = Extract<ListEntry, { kind: 'travel' }>;

type TravelCardProps = {
  entry: TravelEntry;
  expanded: boolean;
  onToggle: (travelId: string) => void;
  onSelectTravel: (travelId: string) => void;
  onSelectActivity: (activityId: string) => void;
};

export const TravelCard = ({
  entry,
  expanded,
  onToggle,
  onSelectTravel,
  onSelectActivity,
}: TravelCardProps) => {
  const { travel, children, summary } = entry;

  return (
    <View style={styles.root}>
      <View style={styles.head}>
        <Pressable
          accessibilityLabel={
            expanded ? `${travel.name} を折りたたむ` : `${travel.name} を展開`
          }
          accessibilityState={{ expanded }}
          hitSlop={8}
          onPress={() => onToggle(travel.id)}
          style={styles.toggle}
        >
          <Text style={styles.toggleText}>{expanded ? '▾' : '▸'}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${travel.name} を開く`}
          android_ripple={{ color: colors.rule }}
          onPress={() => onSelectTravel(travel.id)}
          style={styles.select}
        >
          <View style={styles.titleRow}>
            <Text numberOfLines={1} style={styles.title}>
              {travel.name}
            </Text>
            <TravelTag />
          </View>
          <View style={styles.stats}>
            <Text style={styles.stat}>
              {formatPeriod(summary.startDate, summary.endDate)}
            </Text>
            <Text style={styles.stat}>{summary.count} activities</Text>
            <Text style={styles.stat}>{formatKm(summary.distance)}</Text>
            <Text style={styles.stat}>{formatGain(summary.gain)}</Text>
          </View>
        </Pressable>
      </View>
      {expanded && (
        <View style={styles.children}>
          {children.map(child => (
            <ActivityCard
              activity={child}
              key={child.id}
              nested
              onSelect={onSelectActivity}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.paper2,
    borderColor: colors.rule,
    borderRadius: radius.card,
    borderWidth: 1,
    overflow: 'hidden',
  },
  head: {
    alignItems: 'stretch',
    flexDirection: 'row',
  },
  toggle: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
  },
  toggleText: {
    color: colors.inkSoft,
    fontSize: 12,
  },
  select: {
    flex: 1,
    gap: 6,
    paddingRight: 14,
    paddingVertical: 12,
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  title: {
    color: colors.ink,
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  stat: {
    color: colors.inkSoft,
    fontSize: 12,
  },
  children: {
    borderTopColor: colors.rule,
    borderTopWidth: 1,
    gap: 8,
    padding: 8,
  },
});
