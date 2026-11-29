import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { photoPlace } from '../../model/domain/format';
import type { TrajectoryPhoto } from '../../model/domain/types';
import { colors, radius } from '../theme/tokens';

type PhotoStripProps = {
  photos: TrajectoryPhoto[];
  activePhotoId: string | null;
  onSelectPhoto: (photoId: string) => void;
};

export const PhotoStrip = ({
  photos,
  activePhotoId,
  onSelectPhoto,
}: PhotoStripProps) => (
  <View style={styles.root}>
    <Text style={styles.caption}>PHOTOS · {photos.length}</Text>
    {photos.length === 0 ? (
      <Text style={styles.empty}>写真はまだありません</Text>
    ) : (
      <FlatList
        contentContainerStyle={styles.list}
        data={photos}
        horizontal
        keyExtractor={photo => photo.id}
        renderItem={({ item }) => (
          <Pressable
            accessibilityLabel={photoPlace(item) ?? '位置情報なし'}
            onPress={() => onSelectPhoto(item.id)}
            style={[
              styles.item,
              item.id === activePhotoId && styles.itemActive,
            ]}
          >
            <Image source={{ uri: item.thumbnailUrl }} style={styles.image} />
            <Text style={styles.place}>
              {photoPlace(item) ?? '位置情報なし'}
            </Text>
          </Pressable>
        )}
        showsHorizontalScrollIndicator={false}
      />
    )}
  </View>
);

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.paper,
    borderTopColor: colors.rule,
    borderTopWidth: 1,
    gap: 10,
    paddingVertical: 14,
  },
  caption: {
    color: colors.inkSoft,
    fontSize: 11,
    paddingHorizontal: 16,
  },
  empty: {
    color: colors.inkFaint,
    fontSize: 13,
    paddingHorizontal: 16,
  },
  list: {
    gap: 10,
    paddingHorizontal: 16,
  },
  item: {
    borderColor: colors.rule,
    borderRadius: radius.card,
    borderWidth: 1,
    overflow: 'hidden',
    width: 132,
  },
  itemActive: {
    borderColor: colors.accent,
    borderWidth: 2,
  },
  image: {
    backgroundColor: colors.paper2,
    height: 96,
    width: '100%',
  },
  place: {
    color: colors.inkSoft,
    fontSize: 11,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
});
