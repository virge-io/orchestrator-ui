import { ShopCount, countShops } from './filterShops';
import { ShopVirgeMsp, ShopVirgeShop } from './types';

export const DIRECT_LABEL = 'Direct (Formatics)';

export type PartnerEntry = {
    msp: ShopVirgeMsp;
    count: ShopCount;
};

/** The partner panel below "All shops": the partners by name, then the direct entry. */
export type PartnerList = {
    partners: PartnerEntry[];
    /** Null when there are no direct shops, which is always the case for a partner login. */
    direct: { count: ShopCount } | null;
};

/**
 * Builds the partner panel, narrowed by the search text (a match on the partner's company name,
 * or on the direct label). The counts ignore the search and the shop filters on the right.
 */
export const buildPartnerList = (
    msps: ShopVirgeMsp[],
    shops: ShopVirgeShop[],
    query = '',
): PartnerList => {
    const needle = query.trim().toLowerCase();

    const partners = msps
        .filter(
            (msp) => !needle || msp.companyName.toLowerCase().includes(needle),
        )
        .map((msp) => ({
            msp,
            count: countShops(shops, { type: 'msp', mspId: msp.mspId }),
        }))
        .sort((a, b) => a.msp.companyName.localeCompare(b.msp.companyName));

    // Terminated shops are not counted in the pill, but they still make the entry worth showing.
    const hasDirectShops = shops.some((shop) => shop.mspId === null);
    const directMatches =
        !needle || DIRECT_LABEL.toLowerCase().includes(needle);

    return {
        partners,
        direct:
            hasDirectShops && directMatches
                ? { count: countShops(shops, { type: 'direct' }) }
                : null,
    };
};

export const isPartnerListEmpty = ({
    partners,
    direct,
}: PartnerList): boolean => partners.length === 0 && direct === null;
