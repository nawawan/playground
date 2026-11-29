import { sha256 } from 'js-sha256';

// Provided at runtime by react-native-get-random-values (imported in index.js).
declare const crypto: {
  getRandomValues: <T extends Uint8Array>(array: T) => T;
};

const ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

// base64url without padding (RFC 4648 §5). Bit operations are the encoding itself.
/* eslint-disable no-bitwise */
export const toBase64Url = (bytes: Uint8Array): string => {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    const chars = Math.min(4, Math.ceil(((bytes.length - i) * 8) / 6));
    for (let j = 0; j < chars; j += 1) {
      out += ALPHABET[(n >> (18 - j * 6)) & 63];
    }
  }
  return out;
};
/* eslint-enable no-bitwise */

export const randomToken = (byteLength = 32): string =>
  toBase64Url(crypto.getRandomValues(new Uint8Array(byteLength)));

// PKCE S256 (RFC 7636): base64url(sha256(verifier)).
export const challengeOf = (verifier: string): string =>
  toBase64Url(new Uint8Array(sha256.arrayBuffer(verifier)));

// The challenge goes with the sign-in, the verifier with the code exchange.
export const createPkcePair = (): { verifier: string; challenge: string } => {
  const verifier = randomToken(32);
  return { verifier, challenge: challengeOf(verifier) };
};

// "nawawan://auth?code=..&state=.." -> { code, state }. React Native's URL does
// not implement searchParams on every version, so this parses the query itself.
export const readQuery = (url: string): Record<string, string> => {
  const query = url.split('?')[1]?.split('#')[0] ?? '';
  return Object.fromEntries(
    query
      .split('&')
      .filter(Boolean)
      .map(pair => {
        const [key, value = ''] = pair.split('=');
        return [
          decodeURIComponent(key),
          decodeURIComponent(value.replace(/\+/g, ' ')),
        ];
      }),
  );
};
