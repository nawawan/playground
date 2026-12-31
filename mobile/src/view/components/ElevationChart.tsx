import { useState } from 'react';
import {
  type GestureResponderEvent,
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import type { TrajectoryPhoto } from '../../model/domain/types';
import { colors, radius } from '../theme/tokens';

type ElevationChartProps = {
  elevation: number[];
  here: number;
  hereElevation: number;
  hereKm: number;
  minElevation: number;
  maxElevation: number;
  // meters
  totalDistance: number;
  photos: TrajectoryPhoto[];
  activePhotoId: string | null;
  onHereChange: (here: number) => void;
  onSelectPhoto: (photoId: string) => void;
};

const CHART_HEIGHT = 110;
const PADDING = 6;
const LABEL_WIDTH = 120;

const chartPaths = (
  elevation: number[],
  width: number,
  min: number,
  max: number,
) => {
  if (elevation.length === 0 || width === 0) {
    return null;
  }
  const points = elevation.map((value, index) => {
    const x = (index / Math.max(elevation.length - 1, 1)) * width;
    const y =
      CHART_HEIGHT -
      PADDING -
      ((value - min) / (max - min || 1)) * (CHART_HEIGHT - PADDING * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const line = `M ${points.join(' L ')}`;
  return {
    line,
    fill: `${line} L ${width},${CHART_HEIGHT} L 0,${CHART_HEIGHT} Z`,
  };
};

export const ElevationChart = ({
  elevation,
  here,
  hereElevation,
  hereKm,
  minElevation,
  maxElevation,
  totalDistance,
  photos,
  activePhotoId,
  onHereChange,
  onSelectPhoto,
}: ElevationChartProps) => {
  const [width, setWidth] = useState(0);
  const paths = chartPaths(elevation, width, minElevation, maxElevation);
  const hereX = here * width;
  // Keep the label on screen: it flips to the left side near the right edge.
  const labelLeft =
    hereX + 8 + LABEL_WIDTH > width ? hereX - 8 - LABEL_WIDTH : hereX + 8;

  const scrub = (event: GestureResponderEvent) => {
    if (width > 0) {
      onHereChange(event.nativeEvent.locationX / width);
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.headerRow}>
        <Text style={styles.caption}>ELEVATION PROFILE · drag to scrub</Text>
        <View style={styles.statRow}>
          <Stat caption="min" value={`${minElevation}m`} />
          <Stat caption="max" value={`${maxElevation}m`} />
          <Stat caption="km" value={String(Math.trunc(totalDistance / 1000))} />
        </View>
      </View>
      <View
        accessibilityLabel="elevation chart"
        onLayout={(event: LayoutChangeEvent) =>
          setWidth(event.nativeEvent.layout.width)
        }
        // The chart owns horizontal drags so the screen does not scroll while scrubbing.
        onResponderGrant={scrub}
        onResponderMove={scrub}
        onResponderTerminationRequest={() => false}
        onStartShouldSetResponder={() => true}
        style={styles.chart}
      >
        <Svg height={CHART_HEIGHT} pointerEvents="none" width={width}>
          <Defs>
            <LinearGradient id="elevation-fill" x1="0" x2="0" y1="0" y2="1">
              <Stop
                offset="0"
                stopColor={colors.elevation}
                stopOpacity={0.35}
              />
              <Stop
                offset="1"
                stopColor={colors.elevation}
                stopOpacity={0.02}
              />
            </LinearGradient>
          </Defs>
          {[0.25, 0.5, 0.75].map(grid => (
            <Line
              key={grid}
              stroke="rgba(0,0,0,0.06)"
              strokeWidth={1}
              x1={0}
              x2={width}
              y1={CHART_HEIGHT * grid}
              y2={CHART_HEIGHT * grid}
            />
          ))}
          {paths && (
            <>
              <Path d={paths.fill} fill="url(#elevation-fill)" />
              <Path
                d={paths.line}
                fill="none"
                stroke={colors.elevation}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.6}
              />
            </>
          )}
          <Line
            stroke={colors.pin}
            strokeWidth={1.5}
            x1={hereX}
            x2={hereX}
            y1={0}
            y2={CHART_HEIGHT}
          />
        </Svg>
        {photos.map(photo =>
          photo.at === null ? null : (
            <Pressable
              accessibilityLabel="写真を表示"
              hitSlop={10}
              key={photo.id}
              onPress={() => onSelectPhoto(photo.id)}
              style={[
                styles.photoDot,
                { left: photo.at * width - 6 },
                photo.id === activePhotoId && styles.photoDotActive,
              ]}
            />
          ),
        )}
        <View
          pointerEvents="none"
          style={[styles.hereLabel, { left: labelLeft }]}
        >
          <Text style={styles.hereLabelText}>
            {hereElevation}m · {hereKm.toFixed(1)}km
          </Text>
        </View>
      </View>
    </View>
  );
};

const Stat = ({ caption, value }: { caption: string; value: string }) => (
  <View style={styles.stat}>
    <Text style={styles.statCaption}>{caption}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.paper,
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  caption: {
    color: colors.inkSoft,
    fontSize: 11,
  },
  statRow: {
    flexDirection: 'row',
    gap: 16,
  },
  stat: {
    alignItems: 'flex-end',
  },
  statCaption: {
    color: colors.inkSoft,
    fontSize: 10,
  },
  statValue: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  chart: {
    height: CHART_HEIGHT,
  },
  photoDot: {
    backgroundColor: colors.paper,
    borderColor: colors.mutedDot,
    borderRadius: 6,
    borderWidth: 2,
    bottom: 4,
    height: 12,
    position: 'absolute',
    width: 12,
  },
  photoDotActive: {
    borderColor: colors.pin,
  },
  hereLabel: {
    alignItems: 'center',
    backgroundColor: colors.paper,
    borderColor: colors.rule,
    borderRadius: radius.card - 4,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    position: 'absolute',
    top: 0,
    width: LABEL_WIDTH,
  },
  hereLabelText: {
    color: colors.ink,
    fontSize: 11,
  },
});
