import {
    EMPTY_FILTERS,
    SHOP_LIFECYCLES,
    ShopFilters,
    ShopVirgeCustomer,
    ShopVirgeShop,
} from './types';

/** Case-insensitive match on company, billing contact, e-mail, KvK and VAT number. */
export const filterCustomers = (
    customers: ShopVirgeCustomer[],
    query: string,
): ShopVirgeCustomer[] => {
    const needle = query.trim().toLowerCase();
    if (!needle) {
        return customers;
    }
    return customers.filter((customer) =>
        [
            customer.companyName,
            customer.billingContactName,
            customer.billingContactEmail,
            customer.chamberOfCommerceNumber,
            customer.vatNumber,
        ].some((value) => value?.toLowerCase().includes(needle)),
    );
};

/** Case-insensitive match on shop name, description and domain (without the scheme). */
const shopMatchesQuery = (shop: ShopVirgeShop, query: string): boolean => {
    const needle = query.trim().toLowerCase();
    if (!needle) {
        return true;
    }
    return [
        shop.shop.shopName,
        shop.shop.shopDescription,
        shop.shop.vercel.externalUrl.replace(/^https?:\/\//, ''),
    ].some((value) => value.toLowerCase().includes(needle));
};

/** An empty filter list means "no restriction"; no customer means all shops. */
export const filterShops = (
    shops: ShopVirgeShop[],
    {
        customerBlockId,
        customerBlockIds,
        statuses,
        shopTypes,
        shopModes,
        syncStates = [],
        query = '',
    }: ShopFilters,
): ShopVirgeShop[] =>
    shops.filter(
        (shop) =>
            (!customerBlockId || shop.customerBlockId === customerBlockId) &&
            (!customerBlockIds ||
                customerBlockIds.includes(shop.customerBlockId)) &&
            (statuses.length === 0 || statuses.includes(shop.status)) &&
            (shopTypes.length === 0 || shopTypes.includes(shop.shopType)) &&
            (shopModes.length === 0 ||
                shopModes.includes(shop.shop.shopMode)) &&
            (syncStates.length === 0 ||
                syncStates.includes(shop.insync ? 'in sync' : 'out of sync')) &&
            shopMatchesQuery(shop, query),
    );

export type ShopCount = {
    /** Shops with mode:production and status:active. */
    live: number;
    /** All shops except terminated ones. */
    total: number;
};

const COUNTED_STATUSES = SHOP_LIFECYCLES.filter(
    (status) => status !== 'terminated',
);

/**
 * The "live / total" numbers shown in the tree pills. `customers` is one customer, a list of
 * customers (all customers of an MSP; [] counts nothing) or none for all shops.
 * Terminated shops count towards neither number (they stay visible in the table).
 */
export const countShops = (
    shops: ShopVirgeShop[],
    customers?: string | string[] | null,
): ShopCount => {
    const customerBlockIds =
        typeof customers === 'string' ? [customers] : (customers ?? undefined);

    return {
        live: filterShops(shops, {
            ...EMPTY_FILTERS,
            customerBlockIds,
            statuses: ['active'],
            shopModes: ['production'],
        }).length,
        total: filterShops(shops, {
            ...EMPTY_FILTERS,
            customerBlockIds,
            statuses: COUNTED_STATUSES,
        }).length,
    };
};
