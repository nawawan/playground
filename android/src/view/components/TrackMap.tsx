import {
  Camera,
  type CameraRef,
  GeoJSONSource,
  Layer,
  Map,
  type MapRef,
  Marker,
} from '@maplibre/maplibre-react-native';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { boundsOf } from '../../model/domain/geo';
import type { LngLat } from '../../model/domain/types';
import { colors, MAP_STYLE } from '../theme/tokens';

export type MapPhotoMarker = { id: string; lngLat: LngLat };

type TrackMapProps = {
  // Each line is drawn separately (a travel has one per day).
  lines: LngLat[][];
  // Dims the lines: the overview shows many activities at once.
  muted?: boolean;
  // The scrub cursor of the elevation chart.
  here?: LngLat | null;
  photos?: MapPhotoMarker[];
  activePhotoId?: string | null;
  onSelectPhoto?: (photoId: string) => void;
};

const CAMERA_PADDING = { top: 40, right: 32, bottom: 40, left: 32 };

export const TrackMap = ({
  lines,
  muted = false,
  here = null,
  photos = [],
  activePhotoId = null,
  onSelectPhoto,
}: TrackMapProps) => {
  const bounds = useMemo(() => boundsOf(lines), [lines]);
  const cameraRef = useRef<CameraRef>(null);
  const mapRef = useRef<MapRef>(null);
  const loadedRef = useRef(false);

  const zoomBy = async (delta: number) => {
    const zoom = await mapRef.current?.getZoom();
    if (zoom !== undefined) {
      cameraRef.current?.zoomTo(zoom + delta, { duration: 200 });
    }
  };

  // Fitting before the map has loaded / been laid out can leave the camera on a
  // stale viewport (seen on the emulator), so fit imperatively once the map is
  // ready, and again whenever the lines or the view size change.
  const fit = useCallback(() => {
    if (bounds && loadedRef.current) {
      cameraRef.current?.fitBounds(bounds, {
        padding: CAMERA_PADDING,
        duration: 0,
      });
    }
  }, [bounds]);

  useEffect(fit, [fit]);
  const data = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: 'FeatureCollection',
      features: lines
        .filter(line => line.length > 1)
        .map((coordinates, index) => ({
          type: 'Feature',
          id: index,
          properties: {},
          geometry: { type: 'LineString', coordinates },
        })),
    }),
    [lines],
  );

  return (
    <View style={styles.root}>
    <Map
      attribution
      attributionPosition={{ bottom: 4, right: 4 }}
      compass={false}
      logo={false}
      mapStyle={MAP_STYLE}
      onDidFinishLoadingMap={() => {
        loadedRef.current = true;
        fit();
      }}
      onLayout={fit}
      ref={mapRef}
      style={styles.map}
      touchPitch={false}
      touchRotate={false}
    >
      <Camera
        initialViewState={
          bounds ? { bounds, padding: CAMERA_PADDING } : undefined
        }
        ref={cameraRef}
      />
      <GeoJSONSource data={data} id="tracks">
        <Layer
          id="tracks-casing"
          layout={{ 'line-cap': 'round', 'line-join': 'round' }}
          paint={{
            'line-color': colors.paper,
            'line-width': muted ? 4 : 7,
            'line-opacity': 0.9,
          }}
          type="line"
        />
        <Layer
          id="tracks-line"
          layout={{ 'line-cap': 'round', 'line-join': 'round' }}
          paint={{
            'line-color': colors.accent,
            'line-width': muted ? 2 : 4,
            'line-opacity': muted ? 0.75 : 1,
          }}
          type="line"
        />
      </GeoJSONSource>
      {photos.map(photo => (
        <Marker id={`photo-${photo.id}`} key={photo.id} lngLat={photo.lngLat}>
          <Pressable
            accessibilityLabel="写真を表示"
            hitSlop={8}
            onPress={() => onSelectPhoto?.(photo.id)}
            style={[
              styles.photoPin,
              photo.id === activePhotoId && styles.photoPinActive,
            ]}
          />
        </Marker>
      ))}
      {here && (
        <Marker id="here" lngLat={here}>
          <View style={styles.here} />
        </Marker>
      )}
    </Map>
    <View style={styles.controls}>
      <MapButton label="+" name="ズームイン" onPress={() => zoomBy(1)} />
      <MapButton label="−" name="ズームアウト" onPress={() => zoomBy(-1)} />
      <MapButton label="◎" name="全体を表示" onPress={fit} />
    </View>
    </View>
  );
};

const MapButton = ({
  label,
  name,
  onPress,
}: {
  label: string;
  name: string;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityLabel={name}
    accessibilityRole="button"
    android_ripple={{ color: colors.rule, borderless: false }}
    onPress={onPress}
    style={styles.controlButton}
  >
    <Text style={styles.controlText}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  controls: {
    backgroundColor: colors.paper,
    borderColor: colors.rule,
    borderRadius: 10,
    borderWidth: 1,
    elevation: 2,
    overflow: 'hidden',
    position: 'absolute',
    right: 10,
    top: 10,
  },
  controlButton: {
    alignItems: 'center',
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  controlText: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '500',
  },
  here: {
    backgroundColor: colors.pin,
    borderColor: colors.paper,
    borderRadius: 8,
    borderWidth: 3,
    height: 16,
    width: 16,
  },
  photoPin: {
    backgroundColor: colors.paper,
    borderColor: colors.mutedDot,
    borderRadius: 7,
    borderWidth: 2,
    height: 14,
    width: 14,
  },
  photoPinActive: {
    borderColor: colors.pin,
  },
});
