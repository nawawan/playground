import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import type { Identity } from '../../model/domain/types';
import { colors, radius } from '../theme/tokens';

type AccountButtonProps = {
  status: 'checking' | 'signedOut' | 'signingIn' | 'signedIn';
  identity: Identity | null;
  onSignIn: () => void;
  onSignOut: () => void;
};

export const AccountButton = ({
  status,
  identity,
  onSignIn,
  onSignOut,
}: AccountButtonProps) => {
  if (status === 'checking') {
    return null;
  }
  if (status === 'signingIn') {
    return <ActivityIndicator color={colors.inkSoft} size="small" />;
  }
  const signedIn = status === 'signedIn';
  return (
    <Pressable
      accessibilityHint={signedIn ? identity?.email : undefined}
      accessibilityRole="button"
      hitSlop={8}
      onPress={signedIn ? onSignOut : onSignIn}
      style={[styles.button, signedIn && styles.signedIn]}
    >
      <Text style={[styles.text, signedIn && styles.signedInText]}>
        {signedIn ? 'ログアウト' : 'ログイン'}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  signedIn: {
    backgroundColor: colors.paper,
    borderColor: colors.rule,
    borderWidth: 1,
  },
  text: {
    color: colors.paper,
    fontSize: 12,
    fontWeight: '700',
  },
  signedInText: {
    color: colors.ink,
  },
});
