import { launchImageLibrary } from 'react-native-image-picker';

import type { LocalImage } from '../domain/types';

export type PhotoPicker = {
  // Empty when the user cancels.
  pickImages: () => Promise<LocalImage[]>;
};

export const photoPicker: PhotoPicker = {
  pickImages: async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 0,
      // Upload the original file: the backend places photos from their EXIF time.
      assetRepresentationMode: 'current',
      includeExtra: true,
    });
    if (result.didCancel || result.errorCode) {
      if (result.errorCode) {
        console.warn('[trajectory] image picker failed', result.errorMessage);
      }
      return [];
    }
    return (result.assets ?? []).flatMap(asset =>
      asset.uri
        ? [
            {
              uri: asset.uri,
              fileName: asset.fileName ?? `photo-${Date.now()}.jpg`,
              mimeType: asset.type ?? 'image/jpeg',
            },
          ]
        : [],
    );
  },
};
