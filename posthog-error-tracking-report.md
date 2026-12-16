# PostHog error tracking report

> ⚠️ **Needs your attention**
> - No CI or deploy path could be traced in this repo (no workflows, Dockerfile, or host config). Source-map upload only runs on this machine for now. Your production build needs the upload variables below.
> - In production, `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` must be real environment variables, present during `next build` and when the app starts. `.env.local` is not deployed.
> - Any other machine that runs the release build needs hog. Install it with "Set up PostHog with https://posthog.com/install.sh". It also needs a login (`hog auth login`) or `HOG_PERSONAL_API_KEY`.

## What you still need to do

1. **Local builds need nothing more.** The personal API key is already in `.env.local`, which is gitignored. Together with `POSTHOG_PROJECT_ID` and `HOG_HOST`, it lets `npm run build` upload source maps from this machine.
2. **When you set up the pipeline or host that builds production**, add these where the production build runs:
   - `POSTHOG_PROJECT_ID` = `401612`. It's a plain value. Set it **only on production builds**, such as pushes to `main`. It's the switch in `next.config.ts`, so builds without it skip the upload and still pass.
   - `HOG_HOST` = `https://eu.posthog.com`. It's a plain value.
   - A way for hog to log in. Pick one:
     - **OIDC**, on GitHub Actions, GitLab.com or Depot CI. Give the job `permissions: id-token: write`. On GitLab, use `id_tokens: HOG_ID_TOKEN`. Then someone runs `hog ci setup --scope error_tracking:write` in the repository, and a PostHog organization admin approves the request. Don't set `HOG_PERSONAL_API_KEY` where OIDC is used.
     - **`HOG_PERSONAL_API_KEY`** as a CI secret, for other providers, `docker build`, or SSH. Create the key at https://eu.posthog.com/source-maps-key. The 'Source map upload' preset carries the `error_tracking:write` scope. In a Docker build, mount it as a BuildKit secret, never as `ARG` or `ENV`.
   - hog on the build machine. `npm install` brings it in through `@posthog/nextjs-config`. Otherwise use `PostHog/setup-hog@v1` or the install script.
   - `posthog.json` (committed, already names project 401612) must be in the build context.
   - A release identity. In a container build, forward the CI's git variables as `ARG` and `ENV`, because `.git` and the CI variables don't reach the build. For a hand-built image, pass a release name and version from a build argument or from `package.json`.
3. **At run time**, give the process `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST`. These are the names `instrumentation-client.ts` and `instrumentation.ts` read.
4. No CI workflow runs hog yet, so there is no pending approval. After you add one, run `hog ci setup --scope error_tracking:write` once, with hog installed and logged in.

## How errors reach PostHog

The SDKs (`posthog-js` ^1.463.0 and `posthog-node` ^6.10.1) were already installed and initialized, so this run installed no SDK.

- **Browser:** `instrumentation-client.ts` initializes `posthog-js` with `capture_exceptions: true`, which catches uncaught errors and unhandled rejections. `app/global-error.tsx` calls `posthog.captureException(error)` for errors that reach the root error boundary. Events go through the existing `/ingest` reverse proxy in `next.config.ts`.
- **Server:** `onRequestError` in `instrumentation.ts` captures errors from request handling with `posthog-node`, including the request path and method. This run added one thing to `register()` in `instrumentation.ts`. When the token is set, it creates a long-lived `posthog-node` client with `enableExceptionAutocapture: true`. That catches process-level `uncaughtException` and `unhandledRejection` errors, and it registers its handlers once per process. The per-request client in `onRequestError` is unchanged.

`npx tsc --noEmit` passed after the server change.

## Source maps

Files changed: `next.config.ts`, `package.json`, `package-lock.json`. The `@posthog/nextjs-config` dev dependency is new, and `next.config.ts` now exports `withPostHogConfig(nextConfig, …)`. The existing rewrites and other config are unchanged.

The production build command is:

```
npm run build
```

That runs `next build`. When `POSTHOG_PROJECT_ID` is set, it uploads source maps. When it's absent, the upload is skipped and the build still passes. `next start` serves the processed `.next` output, so the run script is unchanged. No API key goes in the config. hog uses `hog auth login`, or `HOG_PERSONAL_API_KEY` and `HOG_HOST` from the environment. Don't set that key on a machine that has no hog login, because the build will fail there.

**Verification:** `npm run build` (Next 16.5.1, Turbopack) passed with the credentials in `.env.local`. The log shows `Uploaded 58 symbol sets, 0 already present, 168 skipped`, so the first symbol sets are already in PostHog project 401612. The log names no release. The 168 skipped files are stale `.next/dev/*` output and runtime files with no chunk ID, so they are not a failure. Delete `.next` before building if you want a quieter log.

Release linking was not wired in this run. No `POSTHOG_RELEASE_ID` is set, so exceptions carry no release ID.

## Notes

- `package.json` has a stale `packageManager: yarn@3.6.4` field. The lockfile and installs use npm. I left the field alone.
- `posthog.json` and the PostHog section of `AGENTS.md` already existed and name this project (401612, EU host).

## How to verify

1. Trigger an error in the browser or in a server route.
2. Open https://eu.posthog.com/project/401612/error_tracking and look for the exception.
3. Uploaded symbol sets are at https://eu.posthog.com/project/401612/error_tracking/configuration.
