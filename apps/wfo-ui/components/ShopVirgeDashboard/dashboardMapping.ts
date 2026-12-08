// The GraphQL query of the dashboard and its mapping to the app types. Kept apart from the RTK
// endpoint (shopVirgeApi.ts) so it can be tested without the UI library.
import {
    DashboardData,
    Language,
    ShopLifecycle,
    ShopMode,
    ShopType,
    ShopVirgeMsp,
    ShopVirgeShop,
} from './types';

/**
 * The most subscriptions (shops and partners together) one request fetches. The backend tenant
 * filter already confines a partner to its own shops, so this is a size guard, not a security
 * limit; `truncated` tells the dashboard when it was hit.
 */
export const DASHBOARD_FETCH_LIMIT = 1000;

// The `type` filter matches the product type of the subscription (several values: "A|B").
export const PRODUCT_TYPE_SHOP = 'Shop';
export const PRODUCT_TYPE_MSP = 'ManagedServicePartner';

// ONE connection for shops and partners, on purpose. Two root fields (`shops: subscriptions(...)` and
// `msps: subscriptions(...)`) are executed concurrently by GraphQL on the same database session and
// fail with "This session is provisioning a new connection; concurrent operations are not
// permitted" (found on a real backend, 6 of 6 requests; the test app hides it).
//
// The backend filters the connection per login: an admin gets everything, a `shopvirge-msp` partner
// only its own MSP and the shops linked to it (TenantIsolationExtension in wfo-backend-formatics,
// formatics/security/graphql.py). The typed fields come from the auto-registered ShopSubscription /
// ManagedServicePartnerSubscription types; `product.productType` tells the two kinds apart.
export const shopVirgeDashboardQuery = `query ShopVirgeDashboard {
    subscriptions(first: ${DASHBOARD_FETCH_LIMIT}, filterBy: [{field: "type", value: "${PRODUCT_TYPE_SHOP}|${PRODUCT_TYPE_MSP}"}]) {
        pageInfo { hasNextPage }
        page {
            subscriptionId
            status
            insync
            customerId
            description
            product { name productType }
            ... on ShopSubscription {
                shopType
                shop {
                    shopName
                    shopDescription
                    shopId
                    shopMode
                    mainLanguage
                    alt1Language
                    alt2Language
                    customer {
                        companyName
                        billingContactName
                        billingContactEmail
                        chamberOfCommerceNumber
                        vatNumber
                    }
                    vercel {
                        vercelExternalUrl
                        vercelInternalUrl
                        themeName
                        frontendEnabled
                    }
                }
            }
            ... on ManagedServicePartnerSubscription {
                msp { companyName mspMode }
            }
        }
    }
}`;

// What GraphQL returns. Everything inside the typed fragments is nullable: a shop that is still
// `initial` has no name, URL or customer yet, and the fragment is absent for an untyped result.
type Nullable<T> = T | null | undefined;

export type ShopVirgeGraphqlShop = {
    subscriptionId: string;
    status: string;
    insync: boolean;
    customerId: string;
    description?: Nullable<string>;
    product: { name: string; productType?: Nullable<string> };
    shopType?: Nullable<string>;
    shop?: Nullable<{
        shopName?: Nullable<string>;
        shopDescription?: Nullable<string>;
        shopId?: Nullable<string>;
        shopMode?: Nullable<string>;
        mainLanguage?: Nullable<string>;
        alt1Language?: Nullable<string>;
        alt2Language?: Nullable<string>;
        customer?: Nullable<{
            companyName?: Nullable<string>;
            billingContactName?: Nullable<string>;
            billingContactEmail?: Nullable<string>;
            chamberOfCommerceNumber?: Nullable<string>;
            vatNumber?: Nullable<string>;
        }>;
        vercel?: Nullable<{
            vercelExternalUrl?: Nullable<string>;
            vercelInternalUrl?: Nullable<string>;
            themeName?: Nullable<string>;
            frontendEnabled?: Nullable<boolean>;
        }>;
    }>;
};

export type ShopVirgeGraphqlMsp = {
    subscriptionId: string;
    product: { productType?: Nullable<string> };
    msp?: Nullable<{
        companyName?: Nullable<string>;
        mspMode?: Nullable<string>;
    }>;
};

export type ShopVirgeGraphqlItem = ShopVirgeGraphqlShop | ShopVirgeGraphqlMsp;

export type ShopVirgeDashboardResponse = {
    subscriptions: {
        pageInfo?: Nullable<{ hasNextPage?: Nullable<boolean> }>;
        page: ShopVirgeGraphqlItem[];
    };
};

/**
 * What can really arrive: after a backend failure the base query hands over no data at all, and a
 * denied login (e.g. a partner without an MSP) gets `{ subscriptions: null }` plus errors.
 */
type MaybeDashboardResponse = Nullable<{
    subscriptions?: Nullable<
        Partial<ShopVirgeDashboardResponse['subscriptions']>
    >;
}>;

const isDashboardResponse = (
    response: MaybeDashboardResponse,
): response is ShopVirgeDashboardResponse =>
    Array.isArray(response?.subscriptions?.page);

const isShopItem = (item: ShopVirgeGraphqlItem): item is ShopVirgeGraphqlShop =>
    item.product?.productType === PRODUCT_TYPE_SHOP;

const isMspItem = (item: ShopVirgeGraphqlItem): item is ShopVirgeGraphqlMsp =>
    item.product?.productType === PRODUCT_TYPE_MSP;

// GraphQL serialises the enum member names (ONE_LANGUAGE, TRIAL, NL, ACTIVE), the app works with
// the backend values ('One language', 'trial', 'nl', 'active').
const SHOP_TYPE_BY_ENUM: Record<string, ShopType> = {
    ONE_LANGUAGE: 'One language',
    MULTILINGUAL: 'Multilingual',
};

// The product name is always present, so it covers a result without the typed `shopType` field.
const shopTypeOf = (
    enumValue: Nullable<string>,
    productName: string,
): ShopType =>
    (enumValue ? SHOP_TYPE_BY_ENUM[enumValue] : undefined) ??
    (productName.toLowerCase().includes('multilingual')
        ? 'Multilingual'
        : 'One language');

const lowerOrUndefined = <T extends string>(
    value: Nullable<string>,
): T | undefined => (value ? (value.toLowerCase() as T) : undefined);

const orUndefined = (value: Nullable<string>): string | undefined =>
    value || undefined;

export const toMsp = ({
    subscriptionId,
    msp,
}: ShopVirgeGraphqlMsp): ShopVirgeMsp => ({
    mspId: subscriptionId,
    companyName: msp?.companyName || 'Unnamed partner',
    mspMode: lowerOrUndefined<ShopMode>(msp?.mspMode) ?? 'trial',
});

export const toShop = (
    item: ShopVirgeGraphqlShop,
    mspIds: ReadonlySet<string>,
): ShopVirgeShop => {
    const { shop, product } = item;
    const customer = shop?.customer;
    const vercel = shop?.vercel;

    return {
        subscriptionId: item.subscriptionId,
        productName: product.name,
        shopType: shopTypeOf(item.shopType, product.name),
        status: item.status.toLowerCase() as ShopLifecycle,
        insync: item.insync,
        customerId: item.customerId,
        // A shop belongs to the partner whose subscription id is its customer_id (set by link_shop),
        // anything else ("Formatics") is a direct shop. terminate_shop keeps the partner as
        // customer_id, so a terminated shop stays under its partner.
        mspId: mspIds.has(item.customerId) ? item.customerId : null,
        shop: {
            // A shop in `initial` has no name yet; the subscription description is the best label.
            shopName: shop?.shopName || item.description || item.subscriptionId,
            shopDescription: shop?.shopDescription ?? '',
            shopId: shop?.shopId || item.subscriptionId,
            shopMode: lowerOrUndefined<ShopMode>(shop?.shopMode) ?? 'trial',
            mainLanguage: lowerOrUndefined<Language>(shop?.mainLanguage),
            alt1Language: lowerOrUndefined<Language>(shop?.alt1Language),
            alt2Language: lowerOrUndefined<Language>(shop?.alt2Language),
            customer: {
                companyName: customer?.companyName ?? '',
                billingContactName: customer?.billingContactName ?? '',
                billingContactEmail: customer?.billingContactEmail ?? '',
                chamberOfCommerceNumber: orUndefined(
                    customer?.chamberOfCommerceNumber,
                ),
                vatNumber: orUndefined(customer?.vatNumber),
            },
            vercel: {
                externalUrl: vercel?.vercelExternalUrl ?? '',
                internalUrl: orUndefined(vercel?.vercelInternalUrl),
                themeName: orUndefined(vercel?.themeName),
                frontendEnabled: vercel?.frontendEnabled ?? true,
            },
        },
    };
};

export const toDashboardData = (
    response: MaybeDashboardResponse,
): DashboardData => {
    // Fail with a clear message instead of a TypeError deep in the mapping: the query then ends in
    // an error state, which the dashboard shows as "could not be loaded".
    if (!isDashboardResponse(response)) {
        throw new Error(
            'The ShopVirge dashboard query returned no subscriptions',
        );
    }
    const { subscriptions } = response;
    const mspList = subscriptions.page.filter(isMspItem).map(toMsp);
    const mspIds = new Set(mspList.map((msp) => msp.mspId));

    return {
        msps: mspList,
        shops: subscriptions.page
            .filter(isShopItem)
            .map((item) => toShop(item, mspIds)),
        truncated: Boolean(subscriptions.pageInfo?.hasNextPage),
    };
};
