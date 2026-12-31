import * as Keychain from 'react-native-keychain';

// The BFF session token, kept in the Android Keystore across launches.

export type StoredSession = {
  accessToken: string;
  // unix seconds
  expiresAt: number;
  email: string;
};

const SERVICE = 'nawawan.mobile.session';

let cached: StoredSession | null | undefined;

const isLive = (session: StoredSession) =>
  session.expiresAt > Math.floor(Date.now() / 1000);

export const sessionStore = {
  load: async (): Promise<StoredSession | null> => {
    if (cached === undefined) {
      try {
        const credentials = await Keychain.getGenericPassword({
          service: SERVICE,
        });
        cached = credentials
          ? (JSON.parse(credentials.password) as StoredSession)
          : null;
      } catch (e) {
        console.warn('[auth] failed to read the stored session', e);
        cached = null;
      }
    }
    return cached && isLive(cached) ? cached : null;
  },
  save: async (session: StoredSession): Promise<void> => {
    cached = session;
    await Keychain.setGenericPassword(session.email, JSON.stringify(session), {
      service: SERVICE,
    });
  },
  clear: async (): Promise<void> => {
    cached = null;
    await Keychain.resetGenericPassword({ service: SERVICE });
  },
};
