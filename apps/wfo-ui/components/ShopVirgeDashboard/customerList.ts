import { ShopCount, countShops, customerKey } from './filterShops';
import { ShopVirgeShop } from './types';

export type CustomerEntry = {
    customerKey: string;
    companyName: string;
    /** The shop(s) of the customer, for the subtitle. */
    shopNames: string[];
    count: ShopCount;
};

/**
 * The customer panel of a partner login: the partner's customers by company name, narrowed by the
 * search text (a match on the company name or a shop name). The counts ignore the search and the
 * shop filters on the right.
 */
export const buildCustomerList = (
    shops: ShopVirgeShop[],
    query = '',
): CustomerEntry[] => {
    const needle = query.trim().toLowerCase();
    const byKey = new Map<string, ShopVirgeShop[]>();
    for (const shop of shops) {
        const key = customerKey(shop);
        byKey.set(key, [...(byKey.get(key) ?? []), shop]);
    }

    return [...byKey.entries()]
        .map(([key, customerShops]) => ({
            customerKey: key,
            companyName: customerShops[0].shop.customer.companyName,
            shopNames: customerShops.map(({ shop }) => shop.shopName),
            count: countShops(shops, { type: 'customer', customerKey: key }),
        }))
        .filter(
            ({ companyName, shopNames }) =>
                !needle ||
                [companyName, ...shopNames].some((value) =>
                    value.toLowerCase().includes(needle),
                ),
        )
        .sort((a, b) => a.companyName.localeCompare(b.companyName));
};
