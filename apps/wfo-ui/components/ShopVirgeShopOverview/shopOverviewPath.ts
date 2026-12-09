/** The REST path (relative to ORCHESTRATOR_API_HOST + ORCHESTRATOR_API_PATH) of one shop's overview. */
export const shopOverviewPath = (subscriptionId: string): string =>
    `shopvirge/shops/${encodeURIComponent(subscriptionId)}/overview`;
