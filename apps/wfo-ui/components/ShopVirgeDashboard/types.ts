// Mirrors of the wfo-backend-formatics models (formatics/products/product_blocks and
// product_types/shop.py), in camelCase. Enum values match the backend values so the stub
// data can be swapped for GraphQL results without touching the components.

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

/** The backend "Customer" product block. */
export type ShopVirgeCustomer = {
    customerBlockId: string;
    /**
     * The managed service partner this customer falls under; none means a direct customer.
     * Stub simplification: in the backend the link lives on the shop (its `customer_id` is the
     * MSP subscription id), not on the Customer block.
     */
    mspId?: string;
    companyName: string;
    billingContactName: string;
    billingContactEmail: string;
    chamberOfCommerceNumber?: string;
    vatNumber?: string;
};

/** The backend "Managed Service Partner" product (products/product_blocks/managed_service_partner.py). */
export type ShopVirgeMsp = {
    /** The MSP subscription id; it is the tenant key (`customer_id`) of the shops linked to it. */
    mspId: string;
    /** The Cognito `sub` of the partner's login; the backend maps a partner login to its MSP by it (security/tenant.py). */
    cognitoSub?: string;
    companyName: string;
    billingContactName: string;
    billingContactEmail: string;
    mspMode: ShopMode;
};

/** What is selected in the customer tree; it decides which shops the table shows. */
export type TreeSelection =
    | { type: 'all' }
    | { type: 'msp'; mspId: string }
    | { type: 'customer'; customerBlockId: string };

/** The backend "Vercel" product block. */
export type ShopVirgeVercel = {
    externalUrl: string;
    internalUrl?: string;
    themeName?: string;
    frontendEnabled: boolean;
};

/** A Shop subscription ("Shop one language" / "Shop multilingual") with its Shop block. */
export type ShopVirgeShop = {
    subscriptionId: string;
    productName: 'Shop one language' | 'Shop multilingual';
    shopType: ShopType;
    status: ShopLifecycle;
    /** The WFO subscription `insync` flag. */
    insync: boolean;
    customerBlockId: string;
    shop: {
        shopName: string;
        shopDescription: string;
        shopId: string;
        shopMode: ShopMode;
        mainLanguage: Language;
        alt1Language?: Language;
        alt2Language?: Language;
        vercel: ShopVirgeVercel;
    };
};

export type ShopFilters = {
    customerBlockId?: string | null;
    /** Restrict to the shops of these customers (e.g. all customers of an MSP). None means no restriction; [] matches no shop. */
    customerBlockIds?: string[];
    statuses: ShopLifecycle[];
    shopTypes: ShopType[];
    shopModes: ShopMode[];
    syncStates?: SyncState[];
    /** Free text on shop name, description and domain. */
    query?: string;
};

export const EMPTY_FILTERS: ShopFilters = {
    customerBlockId: null,
    statuses: [],
    shopTypes: [],
    shopModes: [],
    syncStates: [],
    query: '',
};
