import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  formatDuration,
  formatGain,
  formatKm,
} from '../../model/domain/format';
import type { TrajectoryDetailViewState } from '../../viewmodel/useTrajectoryDetailViewModel';
import { ElevationChart } from '../components/ElevationChart';
import { PhotoStrip } from '../components/PhotoStrip';
import { PhotoUploadPanel } from '../components/PhotoUploadPanel';
import { StatusMessage } from '../components/StatusMessage';
import { TrackMap } from '../components/TrackMap';
import { TravelTag } from '../components/TravelTag';
import { colors } from '../theme/tokens';

type TrajectoryDetailScreenProps = TrajectoryDetailViewState;

export const TrajectoryDetailScreen = (props: TrajectoryDetailScreenProps) => {
  const insets = useSafeAreaInsets();
  const { activity } = props;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="一覧に戻る"
          accessibilityRole="button"
          hitSlop={12}
          onPress={props.onBack}
          style={styles.back}
        >
          <Text style={styles.backText}>‹ trajectory</Text>
        </Pressable>
        {props.refining && (
          <ActivityIndicator color={colors.inkSoft} size="small" />
        )}
      </View>
      {activity === null ? (
        <StatusMessage
          actionLabel="一覧に戻る"
          message="アクティビティが見つかりません"
          onAction={props.onBack}
        />
      ) : (
        <>
          <View style={styles.mapWrap}>
            <TrackMap
              activePhotoId={props.activePhotoId}
              here={props.hereLngLat}
              lines={props.segments}
              onSelectPhoto={props.onSelectPhoto}
              photos={props.placedPhotos}
            />
          </View>
          <ScrollView
            contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          >
            <View style={styles.detail}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>{activity.title}</Text>
                {props.isTravel && <TravelTag />}
              </View>
              <View style={styles.stats}>
                <Text style={styles.stat}>{props.when}</Text>
                {props.isTravel && (
                  <Text style={styles.stat}>
                    · {activity.segments?.length} activities
                  </Text>
                )}
                <Text style={styles.stat}>· {formatKm(activity.km)}</Text>
                <Text style={styles.stat}>· {formatGain(activity.gain)}</Text>
                <Text style={styles.stat}>
                  · {formatDuration(activity.duration)}
                </Text>
              </View>
            </View>
            <ElevationChart
              activePhotoId={props.activePhotoId}
              elevation={activity.elevation}
              here={props.here}
              hereElevation={props.hereElevation}
              hereKm={props.hereKm}
              maxElevation={props.maxElevation}
              minElevation={props.minElevation}
              onHereChange={props.onHereChange}
              onSelectPhoto={props.onSelectPhoto}
              photos={activity.photos}
              totalDistance={activity.km}
            />
            <PhotoStrip
              activePhotoId={props.activePhotoId}
              onSelectPhoto={props.onSelectPhoto}
              photos={activity.photos}
            />
            <PhotoUploadPanel
              canSignInToUpload={props.canSignInToUpload}
              canUpload={props.canUpload}
              onSignIn={props.onSignIn}
              onTimeZoneChange={props.onTimeZoneChange}
              onUpload={props.onUploadPhotos}
              status={props.photoUpload}
              timeZone={props.timeZone}
            />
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  back: {
    paddingVertical: 2,
  },
  backText: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
  },
  mapWrap: {
    borderBottomColor: colors.rule,
    borderBottomWidth: 1,
    height: '42%',
  },
  detail: {
    borderBottomColor: colors.rule,
    borderBottomWidth: 1,
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  title: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: '700',
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  stat: {
    color: colors.inkSoft,
    fontSize: 13,
  },
});
