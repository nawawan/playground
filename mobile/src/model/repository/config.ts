// The web app serves the API under the same origin as the site. The production
// host does not expose /api yet, so the app reads from the dev environment.
export const API_BASE_URL = 'https://dev.nawawan.com';

// Same LOD the web app uses for a single activity (frontend/src/trajectory/domain/lod.ts).
export const DETAILED_LOD = 3;

// Where the mobile BFF sends the sign-in result (registered in AndroidManifest.xml).
export const MOBILE_REDIRECT_URI = 'nawawan://auth';
