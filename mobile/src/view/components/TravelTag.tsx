import { StyleSheet, Text } from 'react-native';

import { colors, radius } from '../theme/tokens';

export const TravelTag = () => <Text style={styles.tag}>TRAVEL</Text>;

const styles = StyleSheet.create({
  tag: {
    backgroundColor: colors.tagBackground,
    borderRadius: radius.pill,
    color: colors.tagText,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
});
