/**
 * Backwards-compatible entry point.
 * The JSON API (house types + units CRUD, /api/health, /data.json) now lives in server.ts so the
 * admin panel and the public website always share one validated implementation.
 *
 * Both `tsx api-server.ts` and `npm run dev:backend` start the very same server.
 */
import './server.ts';
