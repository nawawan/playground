import {
  challengeOf,
  createPkcePair,
  randomToken,
  readQuery,
  toBase64Url,
} from './pkce';

describe('pkce', () => {
  it('matches the S256 example of RFC 7636 (appendix B)', () => {
    expect(challengeOf('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')).toBe(
      'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    );
  });

  it('encodes base64url without padding for every remainder', () => {
    const bytes = (...values: number[]) => new Uint8Array(values);
    expect(toBase64Url(bytes())).toBe('');
    expect(toBase64Url(bytes(0xfb))).toBe('-w');
    expect(toBase64Url(bytes(0xfb, 0xff))).toBe('-_8');
    expect(toBase64Url(bytes(0xfb, 0xff, 0xbf))).toBe('-_-_');
  });

  it('makes a verifier and challenge the BFF accepts, never repeating', () => {
    const { verifier, challenge } = createPkcePair();
    // The BFF requires 43..128 unreserved characters and a 43-char challenge.
    expect(verifier).toMatch(/^[A-Za-z0-9\-._~]{43,128}$/);
    expect(challenge).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(randomToken()).not.toBe(randomToken());
  });

  it('reads the redirect query', () => {
    expect(readQuery('nawawan://auth?code=a%2Bb_c&state=xyz')).toEqual({
      code: 'a+b_c',
      state: 'xyz',
    });
    expect(readQuery('nawawan://auth')).toEqual({});
  });
});
