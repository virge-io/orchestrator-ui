// The app-side shape of the ShopVirge shop overview page. The backend will build it from the WFO
// subscription (status, sync, Shop block, billing contact) plus the ShopVirge shop config
// (`GET /shops/config/{shop_id}`: contact, legal, logo, analytics id, languages and texts).
import {
    Language,
    ShopLifecycle,
    ShopMode,
    ShopVirgeShopCustomer,
} from '../ShopVirgeDashboard/types';

/** The static texts of one language (`config.languages.<slot>.static_texts`). */
export type ShopStaticTexts = {
    about: string;
    terms: string;
    privacyPolicy: string;
    returnPolicy: string;
};

export type ShopLanguageSlot = 'main' | 'alt1' | 'alt2';

export type ShopOverviewLanguage = {
    slot: ShopLanguageSlot;
    /** The language code of the WFO Shop block (main/alt1/alt2_language). */
    code?: Language | null;
    /** The language name from the shop config, e.g. "Nederlands". */
    name: string;
    staticTexts: ShopStaticTexts;
};

/** `config.contact`; empty strings mean the value is not set. */
export type ShopOverviewContact = {
    company: string;
    website?: string | null;
    phone: string;
    email: string;
    address: string;
    zipCode: string;
    city: string;
};

/**
 * Figures the ShopVirge backend has no endpoint for (verified 2026-12-08): the Formatics backend counts
 * the products from the `Content-Range` header of the product list and derives orders and revenue from the
 * newest 100 completed orders, like the shop editor. `null` means "not available" and shows as a dash.
 */
export type ShopOverviewStats = {
    productCount: number | null;
    ordersLast30Days: number | null;
    revenueLast30Days: number | null;
    /** The 100 newest orders all lie inside the 30 days, so the two figures are a lower bound ("12+"). */
    capped: boolean;
};

export type ShopOverview = {
    /** The WFO subscription id; the route key and the target of the Subscription button. */
    subscriptionId: string;
    status: ShopLifecycle;
    /** The WFO subscription `insync` flag. */
    insync: boolean;
    /** The ShopVirge shop UUID (Shop block `shop_id`). */
    shopId: string;
    shopName: string;
    shopMode: ShopMode;
    /** The Customer block of the shop: company and billing contact. */
    customer: ShopVirgeShopCustomer;
    contact: ShopOverviewContact;
    legal: { kvkNumber?: string | null; btwNumber?: string | null };
    googleAnalyticsId?: string | null;
    /**
     * A displayable image URL, NOT the config value: `config.logo` is an S3 key
     * (`<shop_id>/<file name>`). The backend builds the URL like shop-poc `buildImageUrl` does
     * (CloudFront + Serverless Image Handler) and should ask the handler for a resized image
     * (about 2x the page's 240x96 box) instead of the original, which has no size limit.
     */
    logoUrl?: string | null;
    /** The enabled languages only, main first. */
    languages: ShopOverviewLanguage[];
    stats: ShopOverviewStats;
};
