// The app-side shape of the ShopVirge dashboard data. It is built from the WFO GraphQL
// `subscriptions` query by `toDashboardData` (shopVirgeApi.ts); the backend models are in
// wfo-backend-formatics (formatics/products/product_blocks and product_types/shop.py).

export type ShopType = 'One language' | 'Multilingual';
export type ShopMode = 'trial' | 'production';
export type Language = 'nl' | 'en' | 'de' | 'fr';
export type ShopLifecycle =
    | 'initial'
    | 'provisioning'
    | 'active'
    | 'terminated';

export const SHOP_TYPES: ShopType[] = ['One language', 'Multilingual'];
export const SHOP_MODES: ShopMode[] = ['trial', 'production'];

/** The WFO subscription `insync` flag, as a filterable state. */
export type SyncState = 'in sync' | 'out of sync';
export const SYNC_STATES: SyncState[] = ['in sync', 'out of sync'];
export const SHOP_LIFECYCLES: ShopLifecycle[] = [
    'initial',
    'provisioning',
    'active',
    'terminated',
];

/** The backend "Managed Service Partner" product (products/product_blocks/managed_service_partner.py). */
export type ShopVirgeMsp = {
    /** The MSP subscription id; it is the tenant key (`customer_id`) of the shops linked to it. */
    mspId: string;
    companyName: string;
    mspMode: ShopMode;
};

/**
 * The Customer block of a shop. There is no customer registry: every shop owns its own copy, so
 * the same company can appear on several shops (deduplication is parked, shop-poc#397).
 */
export type ShopVirgeShopCustomer = {
    companyName: string;
    billingContactName: string;
    billingContactEmail: string;
    chamberOfCommerceNumber?: string | null;
    vatNumber?: string | null;
};

/** The backend "Vercel" product block. Empty strings mean the value is not set (yet). */
export type ShopVirgeVercel = {
    externalUrl: string;
    internalUrl?: string;
    themeName?: string;
    frontendEnabled: boolean;
};

/** A Shop subscription ("Shop one language" / "Shop multilingual") with its Shop block. */
export type ShopVirgeShop = {
    subscriptionId: string;
    productName: string;
    shopType: ShopType;
    status: ShopLifecycle;
    /** The WFO subscription `insync` flag. */
    insync: boolean;
    /** The subscription `customer_id`: the MSP subscription id, or "Formatics" for a direct shop. */
    customerId: string;
    /** The partner the shop belongs to: the MSP whose subscription id is `customerId`, else null (direct). */
    mspId: string | null;
    shop: {
        shopName: string;
        shopDescription: string;
        shopId: string;
        shopMode: ShopMode;
        mainLanguage?: Language;
        alt1Language?: Language;
        alt2Language?: Language;
        customer: ShopVirgeShopCustomer;
        vercel: ShopVirgeVercel;
    };
};

/** What the dashboard shows: the partners and shops the backend returned for this login. */
export type DashboardData = {
    msps: ShopVirgeMsp[];
    shops: ShopVirgeShop[];
    /** True when the backend has more shops than were fetched; the list is then incomplete. */
    truncated: boolean;
};

/** What is selected in the partner panel; it decides which shops the table shows. */
export type PartnerSelection =
    | { type: 'all' }
    | { type: 'msp'; mspId: string }
    /** Shops of Formatics' own customers: linked to no partner. */
    | { type: 'direct' }
    /** One customer of a partner login (see `customerKey` in filterShops.ts). */
    | { type: 'customer'; customerKey: string };

export const ALL_SHOPS: PartnerSelection = { type: 'all' };

/** The filters above the shops table (the partner selection is separate). */
export type ShopFilters = {
    statuses: ShopLifecycle[];
    shopTypes: ShopType[];
    shopModes: ShopMode[];
    syncStates?: SyncState[];
    /** Free text on shop name, description, domain, company and billing contact. */
    query?: string;
};

export const EMPTY_FILTERS: ShopFilters = {
    statuses: [],
    shopTypes: [],
    shopModes: [],
    syncStates: [],
    query: '',
};
