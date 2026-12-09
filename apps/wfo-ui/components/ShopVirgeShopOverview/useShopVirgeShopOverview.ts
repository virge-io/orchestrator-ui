import { useGetShopVirgeShopOverviewQuery } from './shopOverviewApi';
import { ShopOverview } from './types';

type ShopOverviewQuery = {
    data: ShopOverview | undefined;
    isLoading: boolean;
    error: unknown;
    refetch: () => void;
};

export const useShopVirgeShopOverview = (
    subscriptionId: string | undefined,
): ShopOverviewQuery => {
    const { data, isLoading, error, refetch } =
        useGetShopVirgeShopOverviewQuery(subscriptionId ?? '', {
            skip: subscriptionId === undefined,
        });

    return {
        data,
        // The router has no id yet during the first render of a dynamic page, and the query is skipped then.
        isLoading: subscriptionId === undefined || isLoading,
        error,
        refetch,
    };
};
