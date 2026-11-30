import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius } from '../theme/tokens';

type StatusMessageProps = {
  message: string;
  loading?: boolean;
  actionLabel?: string;
  onAction?: () => void;
};

export const StatusMessage = ({
  message,
  loading = false,
  actionLabel,
  onAction,
}: StatusMessageProps) => (
  <View style={styles.root}>
    {loading && <ActivityIndicator color={colors.inkSoft} />}
    <Text style={styles.message}>{message}</Text>
    {actionLabel && onAction && (
      <Pressable onPress={onAction} style={styles.action}>
        <Text style={styles.actionText}>{actionLabel}</Text>
      </Pressable>
    )}
  </View>
);

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    color: colors.inkSoft,
    fontSize: 14,
  },
  action: {
    borderColor: colors.rule,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  actionText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
});
