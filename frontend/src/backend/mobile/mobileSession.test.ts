import { describe, expect, it } from "vitest";
import mobileApi from "../pages/mobile/api";
import {
  isCodeChallenge,
  readAccessClaims,
  seal,
  toBase64Url,
  unseal,
  verifyCodeChallenge,
} from "./mobileSession";

const KEY = btoa(String.fromCharCode(...new Uint8Array(32).map((_, i) => i + 1)));
const OTHER_KEY = btoa(String.fromCharCode(...new Uint8Array(32).fill(7)));
const NOW = 1_800_000_000;

// An Access-like JWT: only the payload is read by the BFF (the signature was
// verified by Access / accessAuth before it got here).
const jwtWith = (claims: object) =>
  ["eyJhbGciOiJSUzI1NiJ9", toBase64Url(new TextEncoder().encode(JSON.stringify(claims))), "sig"].join(".");
const JWT = jwtWith({ email: "me@example.com", exp: NOW + 3600 });

const VERIFIER = "a".repeat(43) + "-._~0123456789";
const challengeOf = async (verifier: string) =>
  toBase64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));

describe("seal / unseal", () => {
  it("round-trips a payload of the expected kind", async () => {
    const token = await seal(KEY, { kind: "session", jwt: JWT, exp: NOW + 10 });
    expect(await unseal(KEY, token, "session", NOW)).toEqual({ kind: "session", jwt: JWT, exp: NOW + 10 });
  });

  it("rejects another kind, expiry, another key, tampering and garbage", async () => {
    const code = await seal(KEY, { kind: "code", jwt: JWT, codeChallenge: "x", exp: NOW + 10 });
    expect(await unseal(KEY, code, "session", NOW)).toBeNull();
    expect(await unseal(KEY, code, "code", NOW + 10)).toBeNull();
    expect(await unseal(OTHER_KEY, code, "code", NOW)).toBeNull();
    const tampered = code.slice(0, -2) + (code.endsWith("AA") ? "BB" : "AA");
    expect(await unseal(KEY, tampered, "code", NOW)).toBeNull();
    expect(await unseal(KEY, "not-a-token", "code", NOW)).toBeNull();
  });

  it("uses a fresh IV, so the same payload seals differently", async () => {
    const payload = { kind: "session", jwt: JWT, exp: NOW } as const;
    expect(await seal(KEY, payload)).not.toBe(await seal(KEY, payload));
  });

  it("refuses a key that is not 32 bytes", async () => {
    await expect(seal(btoa("short"), { kind: "session", jwt: JWT, exp: NOW })).rejects.toThrow();
  });
});

describe("PKCE", () => {
  it("accepts the verifier of the challenge only", async () => {
    const challenge = await challengeOf(VERIFIER);
    expect(isCodeChallenge(challenge)).toBe(true);
    expect(await verifyCodeChallenge(VERIFIER, challenge)).toBe(true);
    expect(await verifyCodeChallenge(VERIFIER.replace("a", "b"), challenge)).toBe(false);
    // too short to be a verifier
    expect(await verifyCodeChallenge("abc", await challengeOf("abc"))).toBe(false);
  });
});

describe("readAccessClaims", () => {
  it("reads email and exp, or null", () => {
    expect(readAccessClaims(JWT)).toEqual({ email: "me@example.com", exp: NOW + 3600 });
    expect(readAccessClaims(jwtWith({ common_name: "service-token" }))).toBeNull();
    expect(readAccessClaims("garbage")).toBeNull();
  });
});

describe("mobile API", () => {
  const env = { API_URL: "http://backend.invalid", MOBILE_SESSION_KEY: KEY };
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const liveJwt = jwtWith({ email: "me@example.com", exp });

  const exchange = (body: object) =>
    mobileApi.request(
      "/auth/token",
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
      env,
    );

  it("exchanges a code + verifier for a session that /me accepts", async () => {
    const code = await seal(KEY, { kind: "code", jwt: liveJwt, codeChallenge: await challengeOf(VERIFIER), exp });
    const res = await exchange({ code, code_verifier: VERIFIER });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { access_token: string; expires_at: number; email: string };
    expect(body).toMatchObject({ expires_at: exp, email: "me@example.com" });

    const me = await mobileApi.request("/me", { headers: { Authorization: `Bearer ${body.access_token}` } }, env);
    expect(me.status).toBe(200);
    expect(await me.json()).toEqual({ email: "me@example.com", expires_at: exp });
  });

  it("refuses a wrong verifier, and a session used as a code", async () => {
    const code = await seal(KEY, { kind: "code", jwt: liveJwt, codeChallenge: await challengeOf(VERIFIER), exp });
    expect((await exchange({ code, code_verifier: "b".repeat(43) })).status).toBe(400);
    const session = await seal(KEY, { kind: "session", jwt: liveJwt, exp });
    expect((await exchange({ code: session, code_verifier: VERIFIER })).status).toBe(400);
  });

  it("needs a valid session for the protected routes", async () => {
    expect((await mobileApi.request("/me", {}, env)).status).toBe(401);
    const code = await seal(KEY, { kind: "code", jwt: liveJwt, codeChallenge: "x", exp });
    const asBearer = { headers: { Authorization: `Bearer ${code}` } };
    expect((await mobileApi.request("/me", asBearer, env)).status).toBe(401);
    expect((await mobileApi.request("/activities/1/photos", { method: "POST", ...asBearer }, env)).status).toBe(401);
  });
});
