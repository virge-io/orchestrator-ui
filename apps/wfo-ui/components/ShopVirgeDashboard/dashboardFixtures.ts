import { ShopVirgeMsp, ShopVirgeShop, ShopVirgeShopCustomer } from './types';

// Typed test data for the specs of this folder; the app itself loads the real data from the WFO.

export const MSP_ACME: ShopVirgeMsp = {
    mspId: 'msp-acme',
    companyName: 'Acme Partners',
    mspMode: 'production',
};
export const MSP_BRAVO: ShopVirgeMsp = {
    mspId: 'msp-bravo',
    companyName: 'Bravo Digital',
    mspMode: 'trial',
};
/** A partner without shops. */
export const MSP_CLEAN: ShopVirgeMsp = {
    mspId: 'msp-clean',
    companyName: 'Cleanroom B.V.',
    mspMode: 'trial',
};
export const FIXTURE_MSPS = [MSP_BRAVO, MSP_CLEAN, MSP_ACME];

const customer = (
    companyName: string,
    extra: Partial<ShopVirgeShopCustomer> = {},
): ShopVirgeShopCustomer => ({
    companyName,
    billingContactName: `Contact of ${companyName}`,
    billingContactEmail: `billing@${companyName.toLowerCase().replace(/\W+/g, '-')}.example`,
    ...extra,
});

export const makeShop = (
    id: string,
    overrides: Partial<Omit<ShopVirgeShop, 'shop'>> & {
        shop?: Partial<ShopVirgeShop['shop']>;
    } = {},
): ShopVirgeShop => {
    const { shop, ...rest } = overrides;
    const mspId = rest.mspId ?? null;
    return {
        subscriptionId: `sub-${id}`,
        productName: 'Shop multilingual',
        shopType: 'Multilingual',
        status: 'active',
        insync: true,
        customerId: mspId ?? 'Formatics',
        mspId,
        ...rest,
        shop: {
            shopName: `Shop ${id}`,
            shopDescription: `Description of ${id}`,
            shopId: `shop-${id}`,
            shopMode: 'production',
            mainLanguage: 'nl',
            customer: customer(`Company ${id}`),
            vercel: {
                externalUrl: `https://${id}.example`,
                frontendEnabled: true,
            },
            ...shop,
        },
    };
};

// The same company has a Customer block on two shops (no registry), one of them terminated.
const DE_KORST = customer('Bakkerij De Korst', { vatNumber: 'NL001234567B01' });

export const SHOP_BAKERY = makeShop('bakery', {
    mspId: MSP_ACME.mspId,
    shop: {
        shopName: 'Bakery',
        customer: DE_KORST,
        vercel: {
            externalUrl: 'https://bakkerij.example',
            frontendEnabled: true,
        },
    },
});
export const SHOP_BIKES = makeShop('bikes', {
    mspId: MSP_ACME.mspId,
    productName: 'Shop one language',
    shopType: 'One language',
    insync: false,
    shop: {
        shopName: 'Bikes',
        shopMode: 'trial',
        customer: customer('Fietsen Jansen'),
    },
});
export const SHOP_BAKERY_OLD = makeShop('bakery-old', {
    mspId: MSP_ACME.mspId,
    status: 'terminated',
    shop: { shopName: 'Bakery old', customer: DE_KORST },
});
export const SHOP_BOOKS = makeShop('books', {
    mspId: MSP_BRAVO.mspId,
    status: 'provisioning',
    shop: {
        shopName: 'Books',
        shopMode: 'trial',
        customer: customer('Boeken B.V.'),
    },
});
export const SHOP_CHEESE = makeShop('cheese', {
    shop: {
        shopName: 'Cheese',
        customer: customer('Kaashandel Van Dam', {
            chamberOfCommerceNumber: '12345678',
        }),
    },
});
/** Not set up yet: no domain and no customer details. */
export const SHOP_DRAFT = makeShop('draft', {
    status: 'initial',
    insync: false,
    shop: {
        shopName: 'draft@example.com - Shop multilingual',
        shopMode: 'trial',
        customer: customer(''),
        vercel: { externalUrl: '', frontendEnabled: true },
    },
});

export const FIXTURE_SHOPS = [
    SHOP_BAKERY,
    SHOP_BIKES,
    SHOP_BAKERY_OLD,
    SHOP_BOOKS,
    SHOP_CHEESE,
    SHOP_DRAFT,
];
