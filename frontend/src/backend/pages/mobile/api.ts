import { Hono } from 'hono';
import { createMiddleware } from 'hono/factory';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import * as Sentry from '@sentry/cloudflare';
import { readAccessClaims, seal, unseal, verifyCodeChallenge } from '../../mobile/mobileSession';
import { TrajectoryService, UpstreamError } from '../../service/TrajectoryService';

type Env = {
    API_URL: string;
    MOBILE_SESSION_KEY: string;
};

type Variables = {
    // The signed-in user's Access JWT, forwarded to the backend as it expects.
    accessJwt: string;
};

// Mounted under /api/mobile (not behind Access). The app authenticates with the
// sealed session token as a Bearer token.
const mobileApi = new Hono<{ Bindings: Env; Variables: Variables }>();

const mobileSession = createMiddleware<{ Bindings: Env; Variables: Variables }>(async (c, next) => {
    const token = c.req.header('Authorization')?.match(/^Bearer (.+)$/)?.[1];
    const session = token ? await unseal(c.env.MOBILE_SESSION_KEY, token, 'session') : null;
    if (!session) {
        return c.json({ error: 'Unauthorized' }, 401);
    }
    c.set('accessJwt', session.jwt);
    return next();
});

// Exchanges the one-time code from /admin/mobile/auth/start for a session (PKCE).
mobileApi.post('/auth/token',
    zValidator('json', z.object({ code: z.string().min(1), code_verifier: z.string().min(1) })),
    async (c) => {
        const { code, code_verifier } = c.req.valid('json');
        const payload = await unseal(c.env.MOBILE_SESSION_KEY, code, 'code');
        if (!payload || !(await verifyCodeChallenge(code_verifier, payload.codeChallenge))) {
            return c.json({ error: 'invalid_grant' }, 400);
        }
        const claims = readAccessClaims(payload.jwt);
        if (!claims) {
            return c.json({ error: 'invalid_grant' }, 400);
        }
        const accessToken = await seal(c.env.MOBILE_SESSION_KEY, { kind: 'session', jwt: payload.jwt, exp: claims.exp });
        return c.json({ access_token: accessToken, expires_at: claims.exp, email: claims.email });
    });

mobileApi.get('/me', mobileSession, (c) => {
    const claims = readAccessClaims(c.get('accessJwt'));
    return claims ? c.json({ email: claims.email, expires_at: claims.exp }) : c.json({ error: 'Unauthorized' }, 401);
});

// Same as /api/admin/activities/:id/photos: one photo per request, forwarded as it is.
mobileApi.post('/activities/:id/photos',
    mobileSession,
    zValidator('param', z.object({ id: z.string().regex(/^\d+$/) })),
    async (c) => {
        const contentType = c.req.header('Content-Type') ?? "";
        if (!contentType.startsWith('multipart/form-data') || !c.req.raw.body) {
            return c.json({ error: 'Expected multipart/form-data' }, 400);
        }
        const { id } = c.req.valid('param');
        try {
            return c.json(await TrajectoryService.uploadPhotos(c.env.API_URL, c.get('accessJwt'), id, contentType, c.req.raw.body));
        } catch (e) {
            // 401: the Access JWT was rejected (e.g. revoked); the app signs in again.
            if (e instanceof UpstreamError && [400, 401, 403, 404, 413].includes(e.status)) {
                return c.json({ error: 'Upload rejected' }, e.status as 400 | 401 | 403 | 404 | 413);
            }
            Sentry.captureException("Failed to upload photos (mobile): " + (e instanceof Error ? e.message : String(e)));
            return c.json({ error: 'Failed to upload photos' }, 502);
        }
    });

export default mobileApi;
