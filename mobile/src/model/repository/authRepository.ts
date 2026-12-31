import { InAppBrowser } from 'react-native-inappbrowser-reborn';

import type { MobileMeResponse, MobileTokenResponse } from './apiTypes';
import { API_BASE_URL, MOBILE_REDIRECT_URI } from './config';
import { createPkcePair, randomToken, readQuery } from './pkce';
import { sessionStore } from './sessionStore';
import type { Identity } from '../domain/types';

// Sign-in goes through the mobile BFF (frontend/src/backend/pages/mobile):
//  1. open /admin/mobile/auth/start in a browser tab (Custom Tabs). Cloudflare
//     Access signs the user in there, in a real browser, so Google allows it.
//  2. the BFF redirects back to nawawan://auth with a one-time code.
//  3. the code + PKCE verifier are exchanged for a session token, kept in the Keystore.

export type SignInResult = 'signedIn' | 'cancelled' | 'failed';

export type AuthRepository = {
  // The stored session's user; null when there is none or it is no longer valid.
  restore: () => Promise<Identity | null>;
  signIn: () => Promise<{ result: SignInResult; identity: Identity | null }>;
  signOut: () => Promise<void>;
};

const exchangeCode = async (
  code: string,
  verifier: string,
): Promise<MobileTokenResponse> => {
  const res = await fetch(`${API_BASE_URL}/api/mobile/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, code_verifier: verifier }),
  });
  if (!res.ok) {
    throw new Error(`token exchange failed: ${res.status}`);
  }
  return (await res.json()) as MobileTokenResponse;
};

export const authRepository: AuthRepository = {
  restore: async () => {
    const session = await sessionStore.load();
    if (!session) {
      return null;
    }
    const res = await fetch(`${API_BASE_URL}/api/mobile/me`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });
    if (res.status === 401) {
      await sessionStore.clear();
      return null;
    }
    if (!res.ok) {
      // Offline etc.: trust the stored session until the API says otherwise.
      return { email: session.email, name: null };
    }
    const me = (await res.json()) as MobileMeResponse;
    return { email: me.email, name: null };
  },
  signIn: async () => {
    const { verifier, challenge } = createPkcePair();
    const state = randomToken(16);
    const query = [
      ['redirect_uri', MOBILE_REDIRECT_URI],
      ['code_challenge', challenge],
      ['code_challenge_method', 'S256'],
      ['state', state],
    ]
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');

    const result = await InAppBrowser.openAuth(
      `${API_BASE_URL}/admin/mobile/auth/start?${query}`,
      MOBILE_REDIRECT_URI,
      { showTitle: false, enableUrlBarHiding: true, ephemeralWebSession: false },
    );
    if (result.type !== 'success') {
      return { result: 'cancelled', identity: null };
    }
    const params = readQuery(result.url);
    if (params.state !== state || !params.code) {
      console.warn('[auth] sign-in returned an unexpected redirect');
      return { result: 'failed', identity: null };
    }
    const token = await exchangeCode(params.code, verifier);
    await sessionStore.save({
      accessToken: token.access_token,
      expiresAt: token.expires_at,
      email: token.email,
    });
    return {
      result: 'signedIn',
      identity: { email: token.email, name: null },
    };
  },
  signOut: () => sessionStore.clear(),
};
