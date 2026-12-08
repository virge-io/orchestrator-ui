import { describe, expect, it } from '@jest/globals';

import { customerIdsOfMsp } from './customerTree';
import { countShops, filterCustomers, filterShops } from './filterShops';
import { STUB_CUSTOMERS, STUB_SHOPS } from './stubData';
import { EMPTY_FILTERS } from './types';

describe('filterShops', () => {
    it('returns all shops when no customer or filter is selected', () => {
        expect(filterShops(STUB_SHOPS, EMPTY_FILTERS)).toEqual(STUB_SHOPS);
    });

    it('returns only the shops of the selected customer', () => {
        const result = filterShops(STUB_SHOPS, {
            ...EMPTY_FILTERS,
            customerBlockId: 'cust-001',
        });

        expect(result.length).toBeGreaterThan(1);
        expect(result.every((s) => s.customerBlockId === 'cust-001')).toBe(
            true,
        );
    });

    it('returns nothing for a customer without shops', () => {
        expect(
            filterShops(STUB_SHOPS, {
                ...EMPTY_FILTERS,
                customerBlockId: 'cust-008',
            }),
        ).toEqual([]);
    });

    it('filters on status, shop type and shop mode', () => {
        const byStatus = filterShops(STUB_SHOPS, {
            ...EMPTY_FILTERS,
            statuses: ['terminated', 'initial'],
        });
        expect(byStatus.length).toBeGreaterThan(0);
        expect(
            byStatus.every((s) => ['terminated', 'initial'].includes(s.status)),
        ).toBe(true);

        const byType = filterShops(STUB_SHOPS, {
            ...EMPTY_FILTERS,
            shopTypes: ['Multilingual'],
        });
        expect(byType.length).toBeGreaterThan(0);
        expect(byType.every((s) => s.shopType === 'Multilingual')).toBe(true);

        const byMode = filterShops(STUB_SHOPS, {
            ...EMPTY_FILTERS,
            shopModes: ['trial'],
        });
        expect(byMode.length).toBeGreaterThan(0);
        expect(byMode.every((s) => s.shop.shopMode === 'trial')).toBe(true);
    });

    it('combines the customer and the filters', () => {
        const result = filterShops(STUB_SHOPS, {
            customerBlockId: 'cust-001',
            statuses: ['active'],
            shopTypes: [],
            shopModes: ['production'],
        });

        expect(result.length).toBeGreaterThan(0);
        expect(
            result.every(
                (s) =>
                    s.customerBlockId === 'cust-001' &&
                    s.status === 'active' &&
                    s.shop.shopMode === 'production',
            ),
        ).toBe(true);
    });
});

describe('filterShops text search', () => {
    const search = (query: string, extra = {}) =>
        filterShops(STUB_SHOPS, { ...EMPTY_FILTERS, query, ...extra }).map(
            (s) => s.shop.shopName,
        );

    it('matches the shop name, case-insensitively', () => {
        expect(search('tasting')).toEqual(['JVJ Tasting Events']);
        expect(search('TASTING')).toEqual(['JVJ Tasting Events']);
    });

    it('matches the shop description', () => {
        expect(search('lavender')).toEqual(['Maison Lavande']);
    });

    it('matches the domain, but not the https:// scheme', () => {
        expect(search('winter.nordic')).toEqual(['Nordic Outdoor Winter']);
        expect(search('https')).toEqual([]);
    });

    it('ignores a blank query', () => {
        expect(search('   ')).toHaveLength(STUB_SHOPS.length);
    });

    it('combines with the customer and the other filters', () => {
        expect(search('jvj', { customerBlockId: 'cust-002' })).toEqual([]);
        expect(search('jvj', { statuses: ['provisioning'] })).toEqual([
            'JVJ Tasting Events',
        ]);
    });
});

describe('filterShops sync state', () => {
    const names = (syncStates: ('in sync' | 'out of sync')[], extra = {}) =>
        filterShops(STUB_SHOPS, { ...EMPTY_FILTERS, syncStates, ...extra }).map(
            (s) => s.shop.shopName,
        );

    it('returns only the out-of-sync shops', () => {
        expect(names(['out of sync'])).toEqual([
            'JVJ Tasting Events',
            'Amadeo Outlet',
            'Fietsenmakers Verhuur',
        ]);
    });

    it('returns only the in-sync shops', () => {
        const result = names(['in sync']);
        expect(result).toHaveLength(STUB_SHOPS.length - 3);
        expect(result).not.toContain('Amadeo Outlet');
    });

    it('treats none or both selected as no restriction', () => {
        expect(names([])).toHaveLength(STUB_SHOPS.length);
        expect(names(['in sync', 'out of sync'])).toHaveLength(
            STUB_SHOPS.length,
        );
    });

    it('combines with the other filters', () => {
        expect(names(['out of sync'], { statuses: ['active'] })).toEqual([
            'Amadeo Outlet',
            'Fietsenmakers Verhuur',
        ]);
        expect(names(['out of sync'], { customerBlockId: 'cust-001' })).toEqual(
            ['JVJ Tasting Events'],
        );
    });
});

describe('filterShops for several customers (an MSP)', () => {
    const owners = (customerBlockIds?: string[]) =>
        new Set(
            filterShops(STUB_SHOPS, { ...EMPTY_FILTERS, customerBlockIds }).map(
                (s) => s.customerBlockId,
            ),
        );

    it('returns the shops of all the given customers', () => {
        expect(owners(['cust-002', 'cust-003'])).toEqual(
            new Set(['cust-002', 'cust-003']),
        );
    });

    it('returns nothing for an empty list, and everything for none', () => {
        expect(owners([]).size).toBe(0);
        expect(
            filterShops(STUB_SHOPS, { ...EMPTY_FILTERS, customerBlockIds: [] }),
        ).toEqual([]);
        expect(
            filterShops(STUB_SHOPS, {
                ...EMPTY_FILTERS,
                customerBlockIds: undefined,
            }),
        ).toEqual(STUB_SHOPS);
    });

    it('counts the live and total shops of an MSP, terminated excluded', () => {
        // msp-001: Amadeo, Bakkerij and Fietsenmakers: one live shop in each of 2 shops.
        expect(
            countShops(STUB_SHOPS, customerIdsOfMsp(STUB_CUSTOMERS, 'msp-001')),
        ).toEqual({ live: 3, total: 6 });
        // msp-002: Nordic (its terminated shop is not counted) and Studio Kleurrijk.
        expect(
            countShops(STUB_SHOPS, customerIdsOfMsp(STUB_CUSTOMERS, 'msp-002')),
        ).toEqual({ live: 1, total: 3 });
        // msp-003 has no customers.
        expect(
            countShops(STUB_SHOPS, customerIdsOfMsp(STUB_CUSTOMERS, 'msp-003')),
        ).toEqual({ live: 0, total: 0 });
    });
});

describe('filterCustomers', () => {
    it('returns all customers for an empty or blank query', () => {
        expect(filterCustomers(STUB_CUSTOMERS, '')).toEqual(STUB_CUSTOMERS);
        expect(filterCustomers(STUB_CUSTOMERS, '   ')).toEqual(STUB_CUSTOMERS);
    });

    it('matches the company name case-insensitively', () => {
        const result = filterCustomers(STUB_CUSTOMERS, 'jvj');
        expect(result.map((c) => c.customerBlockId)).toEqual(['cust-001']);
    });

    it('matches contact, e-mail, KvK and VAT number', () => {
        expect(
            filterCustomers(STUB_CUSTOMERS, 'sanne')[0].customerBlockId,
        ).toBe('cust-002');
        expect(
            filterCustomers(STUB_CUSTOMERS, 'goudenkorst.example')[0]
                .customerBlockId,
        ).toBe('cust-003');
        expect(
            filterCustomers(STUB_CUSTOMERS, '64561230')[0].customerBlockId,
        ).toBe('cust-005');
        expect(
            filterCustomers(STUB_CUSTOMERS, 'DE123456789')[0].customerBlockId,
        ).toBe('cust-004');
    });

    it('returns nothing when there is no match', () => {
        expect(filterCustomers(STUB_CUSTOMERS, 'zzz-no-such-customer')).toEqual(
            [],
        );
    });
});

describe('countShops', () => {
    it('counts production and active shops out of all shops of a customer', () => {
        // JVJ: two active production shops and one provisioning trial shop.
        expect(countShops(STUB_SHOPS, 'cust-001')).toEqual({
            live: 2,
            total: 3,
        });
        // Amadeo: one active production shop and one active trial shop.
        expect(countShops(STUB_SHOPS, 'cust-002')).toEqual({
            live: 1,
            total: 2,
        });
    });

    it('does not count terminated shops in the total, nor non-production shops as live', () => {
        // Nordic: one active production shop and one terminated production shop.
        expect(countShops(STUB_SHOPS, 'cust-004')).toEqual({
            live: 1,
            total: 1,
        });
    });

    it('counts a customer whose shops are all terminated as 0 / 0', () => {
        const onlyTerminated = STUB_SHOPS.filter(
            (s) =>
                s.customerBlockId === 'cust-004' && s.status === 'terminated',
        );
        expect(countShops(onlyTerminated, 'cust-004')).toEqual({
            live: 0,
            total: 0,
        });
    });

    it('counts a customer without shops as 0 / 0', () => {
        expect(countShops(STUB_SHOPS, 'cust-008')).toEqual({
            live: 0,
            total: 0,
        });
    });

    it('counts all non-terminated shops when no customer is given', () => {
        const { live, total } = countShops(STUB_SHOPS);
        expect(total).toBe(
            STUB_SHOPS.filter((s) => s.status !== 'terminated').length,
        );
        expect(total).toBeLessThan(STUB_SHOPS.length);
        expect(live).toBe(
            STUB_SHOPS.filter(
                (s) =>
                    s.status === 'active' && s.shop.shopMode === 'production',
            ).length,
        );
    });
});

describe('stub data', () => {
    it('only references existing customers', () => {
        const ids = new Set(STUB_CUSTOMERS.map((c) => c.customerBlockId));
        expect(STUB_SHOPS.every((s) => ids.has(s.customerBlockId))).toBe(true);
    });

    it('has both in-sync and out-of-sync shops', () => {
        expect(STUB_SHOPS.some((s) => s.insync)).toBe(true);
        expect(STUB_SHOPS.some((s) => !s.insync)).toBe(true);
    });

    it('has a one-language shop type iff there is no alternate language', () => {
        expect(
            STUB_SHOPS.every(
                (s) =>
                    (s.shopType === 'One language') ===
                    (s.shop.alt1Language === undefined),
            ),
        ).toBe(true);
    });
});
