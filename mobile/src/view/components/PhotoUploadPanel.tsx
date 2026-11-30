import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type {
  CameraTimeZone,
  PhotoUploadStatus,
} from '../../model/domain/types';
import { colors, radius } from '../theme/tokens';

type PhotoUploadPanelProps = {
  canUpload: boolean;
  canSignInToUpload: boolean;
  timeZone: CameraTimeZone;
  status: PhotoUploadStatus;
  onTimeZoneChange: (timeZone: CameraTimeZone) => void;
  onUpload: () => void;
  onSignIn: () => void;
};

const TIME_ZONES: CameraTimeZone[] = ['JST', 'UTC'];

export const PhotoUploadPanel = ({
  canUpload,
  canSignInToUpload,
  timeZone,
  status,
  onTimeZoneChange,
  onUpload,
  onSignIn,
}: PhotoUploadPanelProps) => {
  if (!canUpload) {
    return canSignInToUpload ? (
      <Pressable onPress={onSignIn} style={styles.signInHint}>
        <Text style={styles.signInHintText}>
          ログインすると写真をアップロードできます
        </Text>
      </Pressable>
    ) : null;
  }

  return (
    <View style={styles.root}>
      <View style={styles.row}>
        <Text style={styles.label}>カメラの時計</Text>
        <View style={styles.segment}>
          {TIME_ZONES.map(zone => (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ checked: zone === timeZone }}
              disabled={status.uploading}
              key={zone}
              onPress={() => onTimeZoneChange(zone)}
              style={[
                styles.segmentItem,
                zone === timeZone && styles.segmentItemActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  zone === timeZone && styles.segmentTextActive,
                ]}
              >
                {zone}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={status.uploading}
        onPress={onUpload}
        style={[styles.upload, status.uploading && styles.uploadBusy]}
      >
        {status.uploading ? (
          <ActivityIndicator color={colors.paper} size="small" />
        ) : null}
        <Text style={styles.uploadText}>
          {status.uploading ? 'アップロード中…' : '写真をアップロード'}
        </Text>
      </Pressable>
      {status.failures.map(failure => (
        <Text key={failure.fileName} style={styles.failure}>
          {failure.fileName}: {failure.reason}
        </Text>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    gap: 10,
    paddingHorizontal: 16,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    color: colors.inkSoft,
    fontSize: 12,
  },
  segment: {
    borderColor: colors.rule,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  segmentItem: {
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  segmentItemActive: {
    backgroundColor: colors.accent,
  },
  segmentText: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  segmentTextActive: {
    color: colors.paper,
  },
  upload: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: radius.card,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    paddingVertical: 12,
  },
  uploadBusy: {
    opacity: 0.7,
  },
  uploadText: {
    color: colors.paper,
    fontSize: 14,
    fontWeight: '700',
  },
  failure: {
    color: colors.pin,
    fontSize: 12,
  },
  signInHint: {
    paddingHorizontal: 16,
  },
  signInHintText: {
    color: colors.inkSoft,
    fontSize: 12,
    textDecorationLine: 'underline',
  },
});
