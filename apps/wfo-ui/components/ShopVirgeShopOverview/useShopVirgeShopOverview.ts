import { useMemo } from 'react';

import { stubOverviewFor } from './overviewFixtures';
import { ShopOverview } from './types';

type ShopOverviewQuery = {
    data: ShopOverview | undefined;
    isLoading: boolean;
    error: unknown;
    refetch: () => void;
};

/**
 * STUB: returns fixture data for any subscription id. It has the shape of an RTK query hook, so
 * wiring the page to the backend only means replacing this body with an
 * `orchestratorApi.injectEndpoints` query (pattern: ../ShopVirgeDashboard/shopVirgeApi.ts).
 */
export const useShopVirgeShopOverview = (
    subscriptionId: string | undefined,
): ShopOverviewQuery => {
    const data = useMemo(
        () => (subscriptionId ? stubOverviewFor(subscriptionId) : undefined),
        [subscriptionId],
    );

    return {
        data,
        // The router has no id yet during the first render of a dynamic page.
        isLoading: subscriptionId === undefined,
        error: undefined,
        refetch: () => undefined,
    };
};
