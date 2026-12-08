import {
    Language,
    ShopLifecycle,
    ShopMode,
    ShopVirgeCustomer,
    ShopVirgeMsp,
    ShopVirgeShop,
} from './types';

// Static stub data, shaped like the backend models. Replace with GraphQL results later.

export const STUB_MSPS: ShopVirgeMsp[] = [
    {
        mspId: 'msp-001',
        cognitoSub: 'stub-sub-msp-001',
        companyName: 'Webwinkel Partners B.V.',
        billingContactName: 'Linda Bosman',
        billingContactEmail: 'finance@webwinkelpartners.example',
        mspMode: 'production',
    },
    {
        mspId: 'msp-002',
        cognitoSub: 'stub-sub-msp-002',
        companyName: 'Digital Retail Group',
        billingContactName: 'Tom Hoekstra',
        billingContactEmail: 'billing@digitalretail.example',
        mspMode: 'production',
    },
    {
        // Intentionally without customers, to show the empty state.
        mspId: 'msp-003',
        cognitoSub: 'stub-sub-msp-003',
        companyName: 'Noorderlicht Media',
        billingContactName: 'Eva Smit',
        billingContactEmail: 'eva@noorderlicht.example',
        mspMode: 'trial',
    },
];

export const STUB_CUSTOMERS: ShopVirgeCustomer[] = [
    {
        customerBlockId: 'cust-001',
        companyName: 'JVJ Selection B.V.',
        billingContactName: 'Jeroen van Jaarsveld',
        billingContactEmail: 'facturatie@jvj-selection.example',
        chamberOfCommerceNumber: '81234567',
        vatNumber: 'NL862345678B01',
    },
    {
        customerBlockId: 'cust-002',
        mspId: 'msp-001',
        companyName: 'Amadeo Interieur',
        billingContactName: 'Sanne de Vries',
        billingContactEmail: 'sanne@amadeo-interieur.example',
        chamberOfCommerceNumber: '73456789',
        vatNumber: 'NL854321987B01',
    },
    {
        customerBlockId: 'cust-003',
        mspId: 'msp-001',
        companyName: 'Bakkerij De Gouden Korst',
        billingContactName: 'Pieter Bakker',
        billingContactEmail: 'administratie@goudenkorst.example',
        chamberOfCommerceNumber: '60123456',
    },
    {
        customerBlockId: 'cust-004',
        mspId: 'msp-002',
        companyName: 'Nordic Outdoor GmbH',
        billingContactName: 'Katrin Lindqvist',
        billingContactEmail: 'accounts@nordic-outdoor.example',
        vatNumber: 'DE123456789',
    },
    {
        customerBlockId: 'cust-005',
        mspId: 'msp-001',
        companyName: 'Fietsenmakers Utrecht',
        billingContactName: 'Mohamed El Idrissi',
        billingContactEmail: 'info@fietsenmakers-utrecht.example',
        chamberOfCommerceNumber: '64561230',
        vatNumber: 'NL001234567B01',
    },
    {
        customerBlockId: 'cust-006',
        companyName: 'Maison Lavande',
        billingContactName: 'Claire Dubois',
        billingContactEmail: 'compta@maison-lavande.example',
        vatNumber: 'FR12345678901',
    },
    {
        customerBlockId: 'cust-007',
        mspId: 'msp-002',
        companyName: 'Studio Kleurrijk',
        billingContactName: 'Fleur Jansen',
        billingContactEmail: 'fleur@studio-kleurrijk.example',
        chamberOfCommerceNumber: '88776655',
    },
    {
        // Intentionally without shops, to show the empty state.
        customerBlockId: 'cust-008',
        companyName: 'Tuincentrum Groenhart',
        billingContactName: 'Ad van der Heijden',
        billingContactEmail: 'ad@groenhart.example',
        chamberOfCommerceNumber: '55443322',
        vatNumber: 'NL812233445B01',
    },
];

type ShopSeed = {
    customerBlockId: string;
    name: string;
    description: string;
    domain: string;
    status: ShopLifecycle;
    mode: ShopMode;
    languages: [Language, ...Language[]];
    theme?: string;
    frontendEnabled?: boolean;
    /** Defaults to true. */
    insync?: boolean;
};

const SEEDS: ShopSeed[] = [
    {
        customerBlockId: 'cust-001',
        name: 'JVJ Selection',
        description: 'Dutch wine and spirits selection',
        domain: 'jvj-selection.example',
        status: 'active',
        mode: 'production',
        languages: ['nl'],
        theme: 'jvj',
    },
    {
        customerBlockId: 'cust-001',
        name: 'JVJ Selection Pro',
        description: 'Trade shop for resellers',
        domain: 'pro.jvj-selection.example',
        status: 'active',
        mode: 'production',
        languages: ['nl'],
        theme: 'jvj',
    },
    {
        customerBlockId: 'cust-001',
        name: 'JVJ Tasting Events',
        insync: false,
        description: 'Tickets for tastings',
        domain: 'events.jvj-selection.example',
        status: 'provisioning',
        mode: 'trial',
        languages: ['nl', 'en'],
        theme: 'jvj',
    },
    {
        customerBlockId: 'cust-002',
        name: 'Amadeo Interieur',
        description: 'Furniture and home accessories',
        domain: 'amadeo-interieur.example',
        status: 'active',
        mode: 'production',
        languages: ['nl', 'en', 'de'],
        theme: 'amadeo',
    },
    {
        customerBlockId: 'cust-002',
        name: 'Amadeo Outlet',
        insync: false,
        description: 'Clearance of last season’s collection',
        domain: 'outlet.amadeo-interieur.example',
        status: 'active',
        mode: 'trial',
        languages: ['nl'],
        theme: 'amadeo',
    },
    {
        customerBlockId: 'cust-003',
        name: 'De Gouden Korst',
        description: 'Order bread and pastry online',
        domain: 'goudenkorst.example',
        status: 'active',
        mode: 'production',
        languages: ['nl'],
    },
    {
        customerBlockId: 'cust-003',
        name: 'Gouden Korst Catering',
        description: 'Catering platters for companies',
        domain: 'catering.goudenkorst.example',
        status: 'initial',
        mode: 'trial',
        languages: ['nl'],
    },
    {
        customerBlockId: 'cust-004',
        name: 'Nordic Outdoor',
        description: 'Outdoor gear for the Nordic climate',
        domain: 'nordic-outdoor.example',
        status: 'active',
        mode: 'production',
        languages: ['de', 'en', 'nl'],
        theme: 'blue',
    },
    {
        customerBlockId: 'cust-004',
        name: 'Nordic Outdoor Winter',
        description: 'Seasonal winter sports shop',
        domain: 'winter.nordic-outdoor.example',
        status: 'terminated',
        mode: 'production',
        languages: ['de'],
        theme: 'blue',
        frontendEnabled: false,
    },
    {
        customerBlockId: 'cust-005',
        name: 'Fietsenmakers Utrecht',
        description: 'Bicycles, parts and repair appointments',
        domain: 'fietsenmakers-utrecht.example',
        status: 'active',
        mode: 'production',
        languages: ['nl', 'en'],
    },
    {
        customerBlockId: 'cust-005',
        name: 'Fietsenmakers Verhuur',
        insync: false,
        description: 'Bicycle rental',
        domain: 'verhuur.fietsenmakers-utrecht.example',
        status: 'active',
        mode: 'trial',
        languages: ['nl'],
        frontendEnabled: false,
    },
    {
        customerBlockId: 'cust-006',
        name: 'Maison Lavande',
        description: 'Lavender products from Provence',
        domain: 'maison-lavande.example',
        status: 'provisioning',
        mode: 'production',
        languages: ['fr', 'en', 'nl'],
        theme: 'purple',
    },
    {
        customerBlockId: 'cust-007',
        name: 'Studio Kleurrijk',
        description: 'Prints and illustrations',
        domain: 'studio-kleurrijk.example',
        status: 'active',
        mode: 'trial',
        languages: ['nl', 'en'],
        theme: 'green',
    },
    {
        customerBlockId: 'cust-007',
        name: 'Kleurrijk Workshops',
        description: 'Book creative workshops',
        domain: 'workshops.studio-kleurrijk.example',
        status: 'initial',
        mode: 'trial',
        languages: ['nl'],
        theme: 'green',
    },
];

export const STUB_SHOPS: ShopVirgeShop[] = SEEDS.map((seed, index) => {
    const [mainLanguage, alt1Language, alt2Language] = seed.languages;
    const id = String(index + 1).padStart(4, '0');
    const slug = seed.domain.split('.')[0];

    return {
        subscriptionId: `00000000-0000-4000-8000-00000000${id}`,
        productName:
            seed.languages.length > 1
                ? 'Shop multilingual'
                : 'Shop one language',
        shopType: seed.languages.length > 1 ? 'Multilingual' : 'One language',
        status: seed.status,
        insync: seed.insync ?? true,
        customerBlockId: seed.customerBlockId,
        shop: {
            shopName: seed.name,
            shopDescription: seed.description,
            shopId: `shop-${id}`,
            shopMode: seed.mode,
            mainLanguage,
            alt1Language,
            alt2Language,
            vercel: {
                externalUrl: `https://${seed.domain}`,
                internalUrl: `https://${slug}-${id}.vercel.app`,
                themeName: seed.theme ?? 'red',
                frontendEnabled: seed.frontendEnabled ?? true,
            },
        },
    };
});
