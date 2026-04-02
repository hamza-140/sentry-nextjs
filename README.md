# Sentry + Next.js Boilerplate

Production-ready starter for Next.js App Router with Sentry wired for client, server, edge runtime, route errors, and source maps.

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- Sentry SDK for Next.js

## What Is Included

- Sentry initialization on:
  - browser via instrumentation-client.ts
  - Node.js runtime via sentry.server.config.ts
  - edge runtime via sentry.edge.config.ts
- App Router error capture in app/global-error.tsx
- Request error hook in instrumentation.ts via onRequestError
- Next.js build wrapping with withSentryConfig in next.config.ts
- Source map upload support configured in next.config.ts
- Sentry event tunnel route set to /monitoring
- Demo API failure route in app/api/sentry-example-api/route.ts
- Demo Sentry page in app/sentry-example-page/page.tsx
- Showcase home page in app/page.tsx

## Quick Start

1. Install dependencies

	npm install

2. Run the app

	npm run dev

3. Open the app

	http://localhost:3000

## Verify Sentry Is Working

You can verify integration from either the home showcase or the dedicated example page.

### Option A: Home Showcase

1. Go to /
2. Trigger each action:
	- Capture Frontend Exception
	- Trigger Backend Error
	- Send Custom Message
3. Check Sentry Issues and Performance for incoming events

### Option B: Example Route

1. Go to /sentry-example-page
2. Click Throw Sample Error
3. Confirm both frontend and backend events appear in Sentry

## Project Structure

- app/page.tsx: primary Sentry showcase UI
- app/sentry-example-page/page.tsx: original Sentry sample page
- app/api/sentry-example-api/route.ts: API route that throws intentionally
- app/global-error.tsx: captures uncaught App Router errors
- instrumentation.ts: loads runtime-specific Sentry config and request error hook
- instrumentation-client.ts: browser-side Sentry init and replay config
- sentry.server.config.ts: Node.js Sentry config
- sentry.edge.config.ts: edge runtime Sentry config
- next.config.ts: withSentryConfig wrapper, source maps, tunnel route, plugin options

## Scripts

- npm run dev: start local development server
- npm run build: production build
- npm run start: run production server
- npm run lint: run ESLint

## Production Hardening Checklist

Before deploying, review these defaults:

1. DSN is currently defined directly in config files. Prefer environment variables.
2. tracesSampleRate is set to 1. Tune this down for production cost control.
3. sendDefaultPii is true. Confirm this is acceptable for your privacy/compliance requirements.
4. Replay rates may be high for some workloads. Adjust replay sampling as needed.
5. Check tunnel route behavior with middleware and hosting setup.

## Recommended Environment Variables

Use .env.local for local development and platform secrets for production:

- NEXT_PUBLIC_SENTRY_DSN
- SENTRY_AUTH_TOKEN
- SENTRY_ORG
- SENTRY_PROJECT
- SENTRY_ENVIRONMENT

Then wire these into sentry.server.config.ts, sentry.edge.config.ts, instrumentation-client.ts, and next.config.ts.

## Notes

- This repo is intended as a boilerplate and demo. The API error route intentionally throws.
- If events do not appear, verify network access, ad blockers, and Sentry project credentials.
