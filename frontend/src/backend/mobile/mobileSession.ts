// Mobile BFF session.
//
// The backend only accepts a Cloudflare Access JWT (Cf-Access-Jwt-Assertion,
// verified against Access's keys), so the BFF cannot mint its own credential for
// it. Instead the app signs in through Access once (in a browser tab), and the BFF
// keeps that user's Access JWT inside an encrypted token it hands to the app:
//
//   code    = seal({ kind: "code", jwt, codeChallenge, exp: now + 2 min })
//   session = seal({ kind: "session", jwt, exp: <Access JWT exp> })
//
// Tokens are AES-GCM sealed with MOBILE_SESSION_KEY, so nothing is stored server
// side; a session ends when the Access JWT inside it expires.

export const CODE_TTL_SECONDS = 120;

// The only place the sign-in result may be sent (registered by the Android app).
export const MOBILE_REDIRECT_URI = "nawawan://auth";

export type CodePayload = {
  kind: "code";
  jwt: string;
  codeChallenge: string;
  // unix seconds
  exp: number;
};

export type SessionPayload = {
  kind: "session";
  jwt: string;
  exp: number;
};

type Payload = CodePayload | SessionPayload;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export const toBase64Url = (bytes: Uint8Array): string => {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

export const fromBase64Url = (value: string): Uint8Array => {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
};

// MOBILE_SESSION_KEY: 32 random bytes, base64 (`openssl rand -base64 32`).
const importKey = (secret: string): Promise<CryptoKey> => {
  const raw = Uint8Array.from(atob(secret), (char) => char.charCodeAt(0));
  if (raw.length !== 32) throw new Error("MOBILE_SESSION_KEY must be 32 bytes (base64)");
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
};

export const seal = async (secret: string, payload: Payload): Promise<string> => {
  const key = await importKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoder.encode(JSON.stringify(payload))),
  );
  const sealed = new Uint8Array(iv.length + cipher.length);
  sealed.set(iv);
  sealed.set(cipher, iv.length);
  return toBase64Url(sealed);
};

// null when the token is malformed, tampered with, of another kind, or expired.
export const unseal = async <K extends Payload["kind"]>(
  secret: string,
  token: string,
  kind: K,
  now: number = Math.floor(Date.now() / 1000),
): Promise<Extract<Payload, { kind: K }> | null> => {
  try {
    const key = await importKey(secret);
    const sealed = fromBase64Url(token);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: sealed.slice(0, 12) }, key, sealed.slice(12));
    const payload = JSON.parse(decoder.decode(plain)) as Payload;
    if (payload.kind !== kind || typeof payload.exp !== "number" || payload.exp <= now) return null;
    return payload as Extract<Payload, { kind: K }>;
  } catch {
    return null;
  }
};

// PKCE S256: base64url(sha256(verifier)) must equal the challenge sent at sign-in start.
export const verifyCodeChallenge = async (verifier: string, challenge: string): Promise<boolean> => {
  if (!/^[A-Za-z0-9\-._~]{43,128}$/.test(verifier)) return false;
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(verifier)));
  return toBase64Url(digest) === challenge;
};

export const isCodeChallenge = (value: string): boolean => /^[A-Za-z0-9_-]{43}$/.test(value);

// Claims the BFF reads from an Access JWT that was already verified.
export const readAccessClaims = (jwt: string): { email: string; exp: number } | null => {
  try {
    const claims = JSON.parse(decoder.decode(fromBase64Url(jwt.split(".")[1] ?? ""))) as {
      email?: unknown;
      exp?: unknown;
    };
    return typeof claims.email === "string" && typeof claims.exp === "number"
      ? { email: claims.email, exp: claims.exp }
      : null;
  } catch {
    return null;
  }
};
