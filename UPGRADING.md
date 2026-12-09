# Upgrading the Virge WFO UI

The app under `apps/wfo-ui` consumes the published UI components package.
Upstream split the example app and the library into separate repositories.
Virge's Cognito sign-in and group rules are app code, so a library update
keeps them in place.

1. Start a branch from Virge's current `main`. Read the
   [library changelog](https://github.com/workfloworchestrator/orchestrator-ui-library/blob/main/CHANGELOG.md),
   [Core compatibility table](https://github.com/workfloworchestrator/orchestrator-ui-library/blob/main/version-compatibility.json),
   and [example app on main](https://github.com/workfloworchestrator/example-orchestrator-ui/tree/main).
2. In `apps/wfo-ui`, run
   `pnpm add -E @orchestrator-ui/orchestrator-ui-components@<version>`.
   Align any changed peers with the example app. Review provider, route, and
   environment changes before applying them to the Virge app.
3. Commit the manifest and lockfile together. Run `pnpm tsc`, `pnpm lint`,
   `pnpm prettier`, `pnpm test`, and `pnpm build` in the app.
4. Use the [staging checks](DEPLOY.md#verify-before-rollout) before merging to
   the deployment branch.

UI 12.1.0 uses GraphQL structured search for subscriptions, products, and
product blocks. It also uses the REST search export endpoint for subscription
CSVs. Core 5.6.0 implements these contracts. The old global Search page was
removed upstream, with search now available on the list pages.

The old `sync:upstream` command built the app by flattening a submodule from a
library release tag. Use this package-based workflow for the current app.
