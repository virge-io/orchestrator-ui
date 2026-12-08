import { ShopOverview } from './types';

// Stub data for the static overview page, in the shape the backend will return. Remove it together
// with `useShopVirgeShopOverview` once the page is wired to the backend.

export const STUB_SHOP_OVERVIEW: ShopOverview = {
    subscriptionId: 'stub-subscription',
    status: 'active',
    insync: true,
    shopId: '0b1c7c52-5d7e-4f0e-9a43-3d5f6b1a2c11',
    shopName: 'Bakery De Korst',
    shopMode: 'production',
    customer: {
        companyName: 'Bakkerij De Korst B.V.',
        billingContactName: 'Sanne de Vries',
        billingContactEmail: 'facturatie@dekorst.example',
        chamberOfCommerceNumber: '12345678',
        vatNumber: 'NL001234567B01',
    },
    contact: {
        company: 'Bakkerij De Korst B.V.',
        website: 'www.dekorst.example',
        phone: '+31 20 123 45 67',
        email: 'info@dekorst.example',
        address: 'Broodstraat 12',
        zipCode: '1011 AB',
        city: 'Amsterdam',
    },
    legal: { kvkNumber: '12345678', btwNumber: 'NL001234567B01' },
    googleAnalyticsId: 'G-ABC123DEF4',
    logoUrl: undefined,
    languages: [
        {
            slot: 'main',
            code: 'nl',
            name: 'Nederlands',
            staticTexts: {
                about: 'Sinds 1952 bakken wij ambachtelijk brood in het hart van Amsterdam.\n\nBestel online en haal het de volgende ochtend vers op.',
                terms: 'Op al onze leveringen zijn de algemene voorwaarden van toepassing.',
                privacyPolicy:
                    'Wij gaan zorgvuldig om met uw gegevens en delen ze niet met derden.',
                returnPolicy: '',
            },
        },
        {
            slot: 'alt1',
            code: 'en',
            name: 'English',
            staticTexts: {
                about: 'Since 1952 we have been baking bread in the heart of Amsterdam.',
                terms: 'Our general terms and conditions apply to all deliveries.',
                privacyPolicy: '',
                returnPolicy: '',
            },
        },
    ],
    stats: {
        productCount: 42,
        ordersLast30Days: 128,
        revenueLast30Days: null,
    },
};

/** The stub overview for the shop of the route, so every link to the page shows something. */
export const stubOverviewFor = (subscriptionId: string): ShopOverview => ({
    ...STUB_SHOP_OVERVIEW,
    subscriptionId,
});
