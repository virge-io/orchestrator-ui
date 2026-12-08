import { displayDomain } from './filterShops';
import { ShopLifecycle, ShopVirgeShop } from './types';

// Sort keys for the shops table columns. EuiInMemoryTable sorts on whatever primitive these return.

const LIFECYCLE_ORDER: Record<ShopLifecycle, number> = {
    initial: 0,
    provisioning: 1,
    active: 2,
    terminated: 3,
};

export const shopNameSortKey = ({ shop }: ShopVirgeShop): string =>
    shop.shopName.toLowerCase();

/** The company of the shop's Customer block. */
export const customerSortKey = ({ shop }: ShopVirgeShop): string =>
    shop.customer.companyName.toLowerCase();

/** The domain without the scheme, as it is displayed. */
export const domainSortKey = ({ shop }: ShopVirgeShop): string =>
    displayDomain(shop.vercel.externalUrl).toLowerCase();

/** Lifecycle first; within one status the out-of-sync shops come first. */
export const statusSortKey = ({ status, insync }: ShopVirgeShop): number =>
    LIFECYCLE_ORDER[status] * 2 + (insync ? 1 : 0);
