import { describe, expect, it } from '@jest/globals';

import {
    FIXTURE_SHOPS,
    MSP_ACME,
    MSP_BRAVO,
    MSP_CLEAN,
} from './dashboardFixtures';
import {
    countShops,
    displayDomain,
    filterShops,
    isInSelection,
} from './filterShops';
import {
    ALL_SHOPS,
    EMPTY_FILTERS,
    PartnerSelection,
    ShopFilters,
} from './types';

const ACME: PartnerSelection = { type: 'msp', mspId: MSP_ACME.mspId };
const DIRECT: PartnerSelection = { type: 'direct' };

const names = (
    filters: Partial<ShopFilters> = {},
    selection: PartnerSelection = ALL_SHOPS,
) =>
    filterShops(FIXTURE_SHOPS, { ...EMPTY_FILTERS, ...filters }, selection).map(
        (s) => s.shop.shopName,
    );

describe('filterShops by partner selection', () => {
    it('returns every shop for all shops and no filters', () => {
        expect(filterShops(FIXTURE_SHOPS, EMPTY_FILTERS)).toEqual(
            FIXTURE_SHOPS,
        );
    });

    it('returns the shops of a partner, terminated ones included', () => {
        expect(names({}, ACME)).toEqual(['Bakery', 'Bikes', 'Bakery old']);
    });

    it('returns the shops linked to no partner for direct', () => {
        expect(names({}, DIRECT)).toEqual([
            'Cheese',
            'draft@example.com - Shop multilingual',
        ]);
    });

    it('returns nothing for a partner without shops or an unknown partner', () => {
        expect(names({}, { type: 'msp', mspId: MSP_CLEAN.mspId })).toEqual([]);
        expect(names({}, { type: 'msp', mspId: 'nope' })).toEqual([]);
    });

    it('tells which selection a shop is in', () => {
        const [bakery, , bakeryOld, , cheese] = FIXTURE_SHOPS;
        expect(isInSelection(bakery, ALL_SHOPS)).toBe(true);
        expect(isInSelection(bakery, ACME)).toBe(true);
        expect(isInSelection(bakery, DIRECT)).toBe(false);
        // A terminated shop keeps its partner.
        expect(isInSelection(bakeryOld, ACME)).toBe(true);
        expect(isInSelection(cheese, ACME)).toBe(false);
        expect(isInSelection(cheese, DIRECT)).toBe(true);
    });
});

describe('filterShops by status, type, mode', () => {
    it('filters on lifecycle status', () => {
        expect(names({ statuses: ['active'] })).toEqual([
            'Bakery',
            'Bikes',
            'Cheese',
        ]);
        expect(names({ statuses: ['initial', 'provisioning'] })).toEqual([
            'Books',
            'draft@example.com - Shop multilingual',
        ]);
    });

    it('filters on shop type', () => {
        expect(names({ shopTypes: ['One language'] })).toEqual(['Bikes']);
    });

    it('filters on shop mode', () => {
        expect(names({ shopModes: ['trial'] })).toEqual([
            'Bikes',
            'Books',
            'draft@example.com - Shop multilingual',
        ]);
    });

    it('combines the selection with the filters', () => {
        expect(
            names({ statuses: ['active'], shopModes: ['production'] }, ACME),
        ).toEqual(['Bakery']);
    });
});

describe('filterShops by sync state', () => {
    it('filters on the insync flag', () => {
        expect(names({ syncStates: ['out of sync'] })).toEqual([
            'Bikes',
            'draft@example.com - Shop multilingual',
        ]);
        expect(names({ syncStates: ['in sync'] })).toHaveLength(4);
        expect(names({ syncStates: ['in sync', 'out of sync'] })).toHaveLength(
            FIXTURE_SHOPS.length,
        );
    });
});

describe('filterShops by search text', () => {
    it('matches name, description and domain without the scheme', () => {
        expect(names({ query: 'bikes' })).toEqual(['Bikes']);
        expect(names({ query: 'Description of books' })).toEqual(['Books']);
        expect(names({ query: 'books.example' })).toEqual(['Books']);
        expect(names({ query: 'https' })).toEqual([]);
    });

    it("matches the shop's customer: company, contact, e-mail, KvK and VAT", () => {
        expect(names({ query: 'kaashandel' })).toEqual(['Cheese']);
        expect(names({ query: 'contact of fietsen' })).toEqual(['Bikes']);
        expect(names({ query: 'billing@boeken' })).toEqual(['Books']);
        expect(names({ query: '12345678' })).toEqual(['Cheese']);
        expect(names({ query: 'nl001234567' })).toEqual([
            'Bakery',
            'Bakery old',
        ]);
    });

    it('ignores case and surrounding blanks; blank means no search', () => {
        expect(names({ query: '  KORST ' })).toEqual(['Bakery', 'Bakery old']);
        expect(names({ query: '   ' })).toHaveLength(FIXTURE_SHOPS.length);
    });

    it('narrows within the selection', () => {
        expect(names({ query: 'korst' }, ACME)).toHaveLength(2);
        expect(names({ query: 'korst' }, DIRECT)).toEqual([]);
    });
});

describe('countShops', () => {
    it('counts production+active as live and everything but terminated as total', () => {
        // Live: Bakery, Cheese. Total: all but the terminated Bakery old.
        expect(countShops(FIXTURE_SHOPS)).toEqual({ live: 2, total: 5 });
    });

    it('counts per partner and for direct shops, ignoring terminated ones', () => {
        expect(countShops(FIXTURE_SHOPS, ACME)).toEqual({ live: 1, total: 2 });
        expect(
            countShops(FIXTURE_SHOPS, { type: 'msp', mspId: MSP_BRAVO.mspId }),
        ).toEqual({ live: 0, total: 1 });
        expect(countShops(FIXTURE_SHOPS, DIRECT)).toEqual({
            live: 1,
            total: 2,
        });
    });

    it('counts nothing for a partner without shops, or for no shops', () => {
        expect(
            countShops(FIXTURE_SHOPS, { type: 'msp', mspId: MSP_CLEAN.mspId }),
        ).toEqual({ live: 0, total: 0 });
        expect(countShops([])).toEqual({ live: 0, total: 0 });
    });
});

describe('displayDomain', () => {
    it('strips the scheme', () => {
        expect(displayDomain('https://shop.example')).toBe('shop.example');
        expect(displayDomain('http://shop.example')).toBe('shop.example');
        expect(displayDomain('')).toBe('');
    });
});
