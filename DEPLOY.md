# Deploying the Virge WFO UI

The deployable Next.js app lives in `apps/wfo-ui`. It installs the published
`@orchestrator-ui/orchestrator-ui-components` package and keeps Virge's Cognito
session and group policy in the app. The root npm workspace still contains the
older library and Storybook projects.

## Build the app

Run these commands from `apps/wfo-ui` with Node.js 24 and the pnpm version in
`package.json`.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm build
```

Use `apps/wfo-ui` as the Vercel project root. If the project has custom npm or
Turbo install/build commands, use `pnpm install --frozen-lockfile` and
`pnpm build` for the app. Keep the existing WFO REST, GraphQL, and Cognito
environment values for each environment. The Dockerfile also installs from the
app lockfile and builds a standalone Next.js image.

## Verify before rollout

Point a preview at a staging WFO backend running Core 5.6.0 or a verified
compatible release. Check the subscriptions and metadata tables, CSV export,
and sign-in with both an admin and a managed service partner.

The backend's existing tenant filter is applied to legacy GraphQL list
arguments. Validate that the backend also scopes the structured search path to
the partner's own tenant before using this UI with partner accounts. Use two
staging tenants and verify search results and counts stay scoped.

See [UPGRADING.md](UPGRADING.md) for the library upgrade workflow.
