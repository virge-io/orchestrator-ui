import {
    ALL_SHOPS,
    EMPTY_FILTERS,
    PartnerSelection,
    SHOP_LIFECYCLES,
    ShopFilters,
    ShopVirgeShop,
} from './types';

/** The domain as displayed: without the scheme. */
export const displayDomain = (externalUrl: string): string =>
    externalUrl.replace(/^https?:\/\//, '');

/**
 * What identifies the customer of a shop. There is no customer id yet (every shop owns its own
 * Customer block, shop-poc#397), so for now a customer is exactly one shop. Once customers can have
 * several shops, replace this key with the customer id and nothing else has to change.
 */
export const customerKey = (shop: ShopVirgeShop): string => shop.subscriptionId;

/** Whether the shop falls under the selected partner (or direct) entry of the partner panel. */
export const isInSelection = (
    shop: ShopVirgeShop,
    selection: PartnerSelection,
): boolean => {
    switch (selection.type) {
        case 'all':
            return true;
        case 'msp':
            return shop.mspId === selection.mspId;
        case 'direct':
            return shop.mspId === null;
        case 'customer':
            return customerKey(shop) === selection.customerKey;
    }
};

/**
 * Case-insensitive match on shop name, description and domain, and on the shop's customer:
 * company, billing contact, e-mail, KvK and VAT number.
 */
const shopMatchesQuery = (shop: ShopVirgeShop, query: string): boolean => {
    const needle = query.trim().toLowerCase();
    if (!needle) {
        return true;
    }
    const { customer } = shop.shop;
    return [
        shop.shop.shopName,
        shop.shop.shopDescription,
        displayDomain(shop.shop.vercel.externalUrl),
        customer.companyName,
        customer.billingContactName,
        customer.billingContactEmail,
        customer.chamberOfCommerceNumber,
        customer.vatNumber,
    ].some((value) => value?.toLowerCase().includes(needle));
};

/** An empty filter list means "no restriction"; the default selection is all shops. */
export const filterShops = (
    shops: ShopVirgeShop[],
    {
        statuses,
        shopTypes,
        shopModes,
        syncStates = [],
        query = '',
    }: ShopFilters,
    selection: PartnerSelection = ALL_SHOPS,
): ShopVirgeShop[] =>
    shops.filter(
        (shop) =>
            isInSelection(shop, selection) &&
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
 * The "live / total" numbers shown in the partner panel pills, for one entry of the panel
 * (default: all shops). Terminated shops count towards neither number (they stay visible in the
 * table).
 */
export const countShops = (
    shops: ShopVirgeShop[],
    selection: PartnerSelection = ALL_SHOPS,
): ShopCount => ({
    live: filterShops(
        shops,
        { ...EMPTY_FILTERS, statuses: ['active'], shopModes: ['production'] },
        selection,
    ).length,
    total: filterShops(
        shops,
        { ...EMPTY_FILTERS, statuses: COUNTED_STATUSES },
        selection,
    ).length,
});
