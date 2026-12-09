import {
    BaseQueryTypes,
    CacheTagType,
    getCacheTag,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { shopOverviewPath } from './shopOverviewPath';
import { ShopOverview } from './types';

const shopOverviewApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        // A REST route of the Formatics backend (`formatics/api/shopvirge/overview.py`), not GraphQL: it
        // merges the WFO subscription with what the ShopVirge backend knows, which the browser cannot reach.
        // The backend answers 404 for an unknown or non-shop id and 502 when ShopVirge cannot be read.
        getShopVirgeShopOverview: build.query<ShopOverview, string>({
            query: shopOverviewPath,
            extraOptions: { baseQueryType: BaseQueryTypes.fetch },
            // A workflow run (modify_shop, ...) invalidates subscriptions, which refreshes this page too.
            providesTags: getCacheTag(CacheTagType.subscriptions),
        }),
    }),
});

export const { useGetShopVirgeShopOverviewQuery } = shopOverviewApi;
