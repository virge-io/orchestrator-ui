import {
    CacheTagType,
    getCacheTag,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { shopVirgeDashboardQuery, toDashboardData } from './dashboardMapping';
import {
    ShopProducts,
    ShopProductsResponse,
    shopProductsQuery,
    toShopProducts,
} from './shopProducts';
import { DashboardData } from './types';

const shopVirgeApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getShopVirgeDashboard: build.query<DashboardData, void>({
            query: () => ({ document: shopVirgeDashboardQuery }),
            transformResponse: toDashboardData,
            // Any workflow run invalidates subscriptions, which refreshes the dashboard too.
            providesTags: getCacheTag(CacheTagType.subscriptions),
        }),
        getShopVirgeShopProducts: build.query<ShopProducts, void>({
            query: () => ({ document: shopProductsQuery }),
            transformResponse: (response: ShopProductsResponse) =>
                toShopProducts(response),
        }),
    }),
});

export const {
    useGetShopVirgeDashboardQuery,
    useGetShopVirgeShopProductsQuery,
} = shopVirgeApi;
