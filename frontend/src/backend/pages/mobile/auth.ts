import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import { accessAuth } from '../../middleware/auth';
import {
    CODE_TTL_SECONDS,
    MOBILE_REDIRECT_URI,
    isCodeChallenge,
    readAccessClaims,
    seal,
} from '../../mobile/mobileSession';

const JWT_HEADER = "Cf-Access-Jwt-Assertion";

type Env = {
    TEAM_DOMAIN: string;
    AUD: string;
    MOBILE_SESSION_KEY: string;
};

// Mounted under /admin/mobile/auth, which Cloudflare Access already protects: the
// app opens it in a browser tab, Access signs the user in, and the request arrives
// here carrying the user's Access JWT.
const mobileAuth = new Hono<{ Bindings: Env }>();

mobileAuth.get('/start',
    accessAuth,
    zValidator('query', z.object({
        redirect_uri: z.literal(MOBILE_REDIRECT_URI),
        code_challenge: z.string().refine(isCodeChallenge),
        code_challenge_method: z.literal('S256'),
        state: z.string().min(16).max(128),
    })),
    async (c) => {
        const { redirect_uri, code_challenge, state } = c.req.valid('query');
        const jwt = c.req.header(JWT_HEADER) ?? "";
        if (!readAccessClaims(jwt)) {
            return c.json({ error: 'Unauthorized' }, 401);
        }
        const code = await seal(c.env.MOBILE_SESSION_KEY, {
            kind: 'code',
            jwt,
            codeChallenge: code_challenge,
            exp: Math.floor(Date.now() / 1000) + CODE_TTL_SECONDS,
        });
        const location = `${redirect_uri}?${new URLSearchParams({ code, state })}`;
        return c.redirect(location, 302);
    });

export default mobileAuth;
