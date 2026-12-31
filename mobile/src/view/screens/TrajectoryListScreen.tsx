import { useMemo } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatKm } from '../../model/domain/format';
import type { TrajectoryListViewState } from '../../viewmodel/useTrajectoryListViewModel';
import { AccountButton } from '../components/AccountButton';
import { ActivityCard } from '../components/ActivityCard';
import { StatusMessage } from '../components/StatusMessage';
import { TrackMap } from '../components/TrackMap';
import { TravelCard } from '../components/TravelCard';
import { YearHeader } from '../components/YearHeader';
import { colors } from '../theme/tokens';

type TrajectoryListScreenProps = TrajectoryListViewState;

export const TrajectoryListScreen = (props: TrajectoryListScreenProps) => {
  const insets = useSafeAreaInsets();
  const { status, overviewTracks } = props;
  const lines = useMemo(
    () => overviewTracks.map(track => track.coordinates),
    [overviewTracks],
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.brand}>nawawan</Text>
        <Text style={styles.title}>trajectory</Text>
        <View style={styles.headerRight}>
          {status === 'ready' && (
            <Text style={styles.total}>
              {props.totalActivities} activities ·{' '}
              {formatKm(props.totalDistance)}
            </Text>
          )}
          <AccountButton
            identity={props.identity}
            onSignIn={props.onSignIn}
            onSignOut={props.onSignOut}
            status={props.authStatus}
          />
        </View>
      </View>
      {props.signInFailed && (
        <Text style={styles.signInError}>
          ログインできませんでした。もう一度お試しください
        </Text>
      )}
      {props.identity && (
        <Text numberOfLines={1} style={styles.identity}>
          {props.identity.email} でログイン中
        </Text>
      )}
      {status === 'loading' && <StatusMessage loading message="読み込み中…" />}
      {status === 'error' && (
        <StatusMessage
          actionLabel="再読み込み"
          message="読み込みに失敗しました"
          onAction={props.onRefresh}
        />
      )}
      {status === 'empty' && (
        <StatusMessage
          actionLabel="再読み込み"
          message="アクティビティがありません"
          onAction={props.onRefresh}
        />
      )}
      {status === 'ready' && (
        <>
          <View style={styles.mapWrap}>
            <TrackMap lines={lines} muted />
          </View>
          <ScrollView
            contentContainerStyle={[
              styles.list,
              { paddingBottom: insets.bottom + 24 },
            ]}
            refreshControl={
              <RefreshControl
                onRefresh={props.onRefresh}
                refreshing={props.refreshing}
              />
            }
          >
            {props.yearGroups.map(group => {
              const open = props.isYearOpen(group.year);
              return (
                <View key={group.year} style={styles.group}>
                  <YearHeader
                    activityCount={group.activityCount}
                    distance={group.distance}
                    onToggle={props.onToggleYear}
                    open={open}
                    year={group.year}
                  />
                  {open &&
                    group.entries.map(entry =>
                      entry.kind === 'activity' ? (
                        <ActivityCard
                          activity={entry.activity}
                          key={`a-${entry.activity.id}`}
                          onSelect={props.onSelectActivity}
                        />
                      ) : (
                        <TravelCard
                          entry={entry}
                          expanded={props.isTravelExpanded(entry.travel.id)}
                          key={`t-${entry.travel.id}`}
                          onSelectActivity={props.onSelectActivity}
                          onSelectTravel={props.onSelectTravel}
                          onToggle={props.onToggleTravel}
                        />
                      ),
                    )}
                </View>
              );
            })}
          </ScrollView>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.paper,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    borderBottomColor: colors.rule,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  brand: {
    color: colors.inkSoft,
    fontSize: 13,
  },
  title: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '900',
  },
  headerRight: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginLeft: 'auto',
  },
  total: {
    color: colors.inkSoft,
    fontSize: 12,
  },
  signInError: {
    backgroundColor: colors.paper2,
    color: colors.pin,
    fontSize: 11,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  identity: {
    backgroundColor: colors.paper2,
    color: colors.inkSoft,
    fontSize: 11,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  mapWrap: {
    borderBottomColor: colors.rule,
    borderBottomWidth: 1,
    height: 240,
  },
  list: {
    gap: 16,
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  group: {
    gap: 8,
  },
});
