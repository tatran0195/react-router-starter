# Database Drivers

This directory is intended for custom database drivers.

## Current Setup

We are currently using `drizzle-orm/bun-sqlite` directly in `packages/db/utils.ts` for a self-hosted Bun server.

## Future Improvements

If you need to support additional database platforms in the future (e.g., Cloudflare D1, PostgreSQL, Turso, Neon, etc.), you can implement and export their respective drivers here.

For example, a previous implementation used a custom `d1-http.ts` driver to connect to Cloudflare D1 over HTTP. If you need to revert to serverless/edge environments, you can re-implement custom drivers in this directory and update `packages/db/utils.ts` to consume them dynamically based on environment variables.
