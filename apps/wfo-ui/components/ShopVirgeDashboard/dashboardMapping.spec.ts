import { describe, expect, it } from '@jest/globals';

import {
    DASHBOARD_FETCH_LIMIT,
    ShopVirgeDashboardResponse,
    ShopVirgeGraphqlMsp,
    ShopVirgeGraphqlShop,
    shopVirgeDashboardQuery,
    toDashboardData,
} from './dashboardMapping';

const MSP_ID = '26f3062a-1e3f-4994-9263-2b500b3d4003';
const OTHER_MSP_ID = '0d7c15a6-7ec0-4c26-97bd-b5121607d230';

// Shaped like the real answer of wfo-backend-formatics: the enums come as member names.
const typedShop = (
    overrides: Partial<ShopVirgeGraphqlShop> & {
        name: string;
        customerId: string;
        status?: string;
    },
): ShopVirgeGraphqlShop => {
    const { name, ...rest } = overrides;
    return {
        subscriptionId: `sub-${name}`,
        status: 'ACTIVE',
        insync: true,
        description: 'Mocked test description',
        product: { name: 'Shop multilingual', productType: 'Shop' },
        shopType: 'MULTILINGUAL',
        shop: {
            shopName: name,
            shopDescription: `Longer ${name}`,
            shopId: `shop-${name}`,
            shopMode: 'TRIAL',
            mainLanguage: 'NL',
            alt1Language: 'EN',
            alt2Language: 'DE',
            customer: {
                companyName: 'ShopVirge',
                billingContactName: 'Fredje Dohmen',
                billingContactEmail: 'teamx@formatics.nl',
                chamberOfCommerceNumber: null,
                vatNumber: null,
            },
            vercel: {
                vercelExternalUrl: 'https://shop.example.com',
                vercelInternalUrl: 'https://test-shop-1.vercel.app',
                themeName: 'red',
                frontendEnabled: true,
            },
        },
        ...rest,
    };
};

const mspItem = (
    subscriptionId: string,
    companyName: string,
    mspMode: string,
): ShopVirgeGraphqlMsp => ({
    subscriptionId,
    product: { productType: 'ManagedServicePartner' },
    msp: { companyName, mspMode },
});

const MSPS = [
    mspItem(MSP_ID, 'Partner B.V.', 'PRODUCTION'),
    mspItem(OTHER_MSP_ID, 'Other B.V.', 'TRIAL'),
];

// One connection holds shops and partners together, in whatever order the backend returns them.
const response = (
    shops: ShopVirgeGraphqlShop[],
    msps: ShopVirgeGraphqlMsp[] = MSPS,
    hasNextPage = false,
): ShopVirgeDashboardResponse => ({
    subscriptions: { pageInfo: { hasNextPage }, page: [...shops, ...msps] },
});

describe('shopVirgeDashboardQuery', () => {
    it('asks for the shops and the partners with their typed fields', () => {
        expect(shopVirgeDashboardQuery).toContain(
            'filterBy: [{field: "type", value: "Shop|ManagedServicePartner"}]',
        );
        expect(shopVirgeDashboardQuery).toContain('... on ShopSubscription');
        expect(shopVirgeDashboardQuery).toContain(
            '... on ManagedServicePartnerSubscription',
        );
        expect(shopVirgeDashboardQuery).toContain(
            'product { name productType }',
        );
        expect(shopVirgeDashboardQuery).toContain(
            `first: ${DASHBOARD_FETCH_LIMIT}`,
        );
    });

    it('has exactly one root subscriptions field', () => {
        // Two root fields run concurrently on one database session and fail on a real backend
        // ("This session is provisioning a new connection; concurrent operations are not permitted").
        expect(shopVirgeDashboardQuery.match(/subscriptions\(/g)).toHaveLength(
            1,
        );
    });
});

describe('toDashboardData', () => {
    const data = toDashboardData(
        response([
            typedShop({ name: 'Linked', customerId: MSP_ID }),
            typedShop({
                name: 'Terminated',
                customerId: MSP_ID,
                status: 'TERMINATED',
            }),
            typedShop({
                name: 'Direct',
                customerId: 'Formatics',
                product: { name: 'Shop one language', productType: 'Shop' },
                shopType: 'ONE_LANGUAGE',
            }),
            typedShop({ name: 'Foreign', customerId: OTHER_MSP_ID }),
        ]),
    );
    const byName = (name: string) =>
        data.shops.find((s) => s.shop.shopName === name)!;

    it('splits the connection into shops and partners by product type', () => {
        expect(data.shops).toHaveLength(4);
        expect(data.msps).toHaveLength(2);
    });

    it('turns the GraphQL enum names into the backend values', () => {
        expect(byName('Linked')).toMatchObject({
            status: 'active',
            shopType: 'Multilingual',
            productName: 'Shop multilingual',
            shop: {
                shopMode: 'trial',
                mainLanguage: 'nl',
                alt1Language: 'en',
                alt2Language: 'de',
            },
        });
        expect(byName('Direct')).toMatchObject({
            shopType: 'One language',
            productName: 'Shop one language',
        });
        expect(data.msps).toEqual([
            {
                mspId: MSP_ID,
                companyName: 'Partner B.V.',
                mspMode: 'production',
            },
            {
                mspId: OTHER_MSP_ID,
                companyName: 'Other B.V.',
                mspMode: 'trial',
            },
        ]);
    });

    it('links a shop to the partner whose subscription id is its customer id', () => {
        expect(byName('Linked').mspId).toBe(MSP_ID);
        expect(byName('Foreign').mspId).toBe(OTHER_MSP_ID);
    });

    it('keeps a terminated shop under its partner', () => {
        expect(byName('Terminated')).toMatchObject({
            status: 'terminated',
            mspId: MSP_ID,
        });
    });

    it('treats a shop of Formatics as a direct shop', () => {
        expect(byName('Direct')).toMatchObject({
            customerId: 'Formatics',
            mspId: null,
        });
    });

    it('maps the customer and vercel blocks, with unset values left out', () => {
        expect(byName('Linked').shop.customer).toEqual({
            companyName: 'ShopVirge',
            billingContactName: 'Fredje Dohmen',
            billingContactEmail: 'teamx@formatics.nl',
            chamberOfCommerceNumber: undefined,
            vatNumber: undefined,
        });
        expect(byName('Linked').shop.vercel).toEqual({
            externalUrl: 'https://shop.example.com',
            internalUrl: 'https://test-shop-1.vercel.app',
            themeName: 'red',
            frontendEnabled: true,
        });
    });

    it('is not truncated when there is no next page', () => {
        expect(data.truncated).toBe(false);
    });

    it('does not depend on the order of the items', () => {
        const shop = typedShop({ name: 'Linked', customerId: MSP_ID });
        const partnersFirst = toDashboardData({
            subscriptions: { page: [...MSPS, shop] },
        });

        expect(partnersFirst.shops[0].mspId).toBe(MSP_ID);
        expect(partnersFirst.msps).toHaveLength(2);
    });

    it('ignores subscriptions of other product types', () => {
        const other = {
            ...typedShop({ name: 'Other', customerId: MSP_ID }),
            product: { name: 'Pokemon', productType: 'Pokemon' },
        };
        const mapped = toDashboardData(response([other]));

        expect(mapped.shops).toEqual([]);
        expect(mapped.msps).toHaveLength(2);
    });
});

describe('toDashboardData for a partner login', () => {
    it('maps the own MSP and its shops; nothing else comes back', () => {
        const partner = toDashboardData(
            response(
                [typedShop({ name: 'Own', customerId: MSP_ID })],
                [MSPS[0]],
            ),
        );

        expect(partner.msps.map((m) => m.mspId)).toEqual([MSP_ID]);
        expect(partner.shops.map((s) => s.mspId)).toEqual([MSP_ID]);
    });

    it('does not link a shop to a partner that was not returned', () => {
        // The UI joins only on what it received; it never invents a partner.
        const partner = toDashboardData(
            response(
                [typedShop({ name: 'Odd', customerId: OTHER_MSP_ID })],
                [MSPS[0]],
            ),
        );

        expect(partner.shops[0].mspId).toBeNull();
    });
});

describe('toDashboardData for incomplete shops', () => {
    it('copes with a shop that is still initial: nothing is set yet', () => {
        const [draft] = toDashboardData(
            response([
                {
                    subscriptionId: 'sub-draft',
                    status: 'INITIAL',
                    insync: false,
                    customerId: 'Formatics',
                    description: 'draft@example.com - Shop multilingual',
                    product: {
                        name: 'Shop multilingual',
                        productType: 'Shop',
                    },
                    shopType: 'MULTILINGUAL',
                    shop: {
                        shopName: null,
                        shopDescription: null,
                        shopId: null,
                        shopMode: 'TRIAL',
                        mainLanguage: null,
                        customer: null,
                        vercel: {
                            vercelExternalUrl: null,
                            vercelInternalUrl: null,
                            themeName: null,
                            frontendEnabled: true,
                        },
                    },
                },
            ]),
        ).shops;

        expect(draft).toMatchObject({
            status: 'initial',
            insync: false,
            shop: {
                // The subscription description is the label of a shop without a name.
                shopName: 'draft@example.com - Shop multilingual',
                shopDescription: '',
                shopId: 'sub-draft',
                mainLanguage: undefined,
                customer: {
                    companyName: '',
                    billingContactName: '',
                    billingContactEmail: '',
                },
                vercel: { externalUrl: '', frontendEnabled: true },
            },
        });
    });

    it('copes with a result without the typed fragment, deriving the type from the product', () => {
        const [untyped] = toDashboardData(
            response([
                {
                    subscriptionId: 'sub-untyped',
                    status: 'ACTIVE',
                    insync: true,
                    customerId: MSP_ID,
                    description: null,
                    product: {
                        name: 'Shop one language',
                        productType: 'Shop',
                    },
                },
            ]),
        ).shops;

        expect(untyped).toMatchObject({
            shopType: 'One language',
            mspId: MSP_ID,
            shop: {
                shopName: 'sub-untyped',
                shopMode: 'trial',
                vercel: { externalUrl: '', frontendEnabled: true },
            },
        });
    });

    it('names a partner without a company name', () => {
        const { msps } = toDashboardData({
            subscriptions: {
                page: [
                    {
                        subscriptionId: MSP_ID,
                        product: { productType: 'ManagedServicePartner' },
                        msp: null,
                    },
                ],
            },
        });

        expect(msps).toEqual([
            { mspId: MSP_ID, companyName: 'Unnamed partner', mspMode: 'trial' },
        ]);
    });
});

describe('toDashboardData truncation', () => {
    it('flags a next page', () => {
        expect(toDashboardData(response([], MSPS, true)).truncated).toBe(true);
        expect(toDashboardData(response([], MSPS, false)).truncated).toBe(
            false,
        );
    });
});

describe('toDashboardData for responses without data', () => {
    // After a backend failure the base query hands over nothing; a denied login (a partner without
    // an MSP) gets a null field. Both must end in an error, never in an empty dashboard.
    const message = 'The ShopVirge dashboard query returned no subscriptions';

    it('throws a clear error when there is no response at all', () => {
        expect(() => toDashboardData(undefined)).toThrow(message);
        expect(() => toDashboardData(null)).toThrow(message);
        expect(() => toDashboardData({})).toThrow(message);
    });

    it('throws a clear error when the field is null, as for a denied login', () => {
        expect(() => toDashboardData({ subscriptions: null })).toThrow(message);
    });

    it('still accepts an empty but valid answer', () => {
        expect(toDashboardData({ subscriptions: { page: [] } })).toEqual({
            msps: [],
            shops: [],
            truncated: false,
        });
    });
});
