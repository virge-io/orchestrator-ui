import { describe, expect, it } from '@jest/globals';

import { FIXTURE_SHOPS } from './dashboardFixtures';
import {
    customerSortKey,
    domainSortKey,
    shopNameSortKey,
    statusSortKey,
} from './shopSortKeys';

const sortedBy = <T extends string | number>(
    key: (s: (typeof FIXTURE_SHOPS)[0]) => T,
) =>
    [...FIXTURE_SHOPS].sort((a, b) =>
        key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0,
    );

describe('shop sort keys', () => {
    it('sorts on the shop name, ignoring case', () => {
        const names = sortedBy(shopNameSortKey).map((s) => s.shop.shopName);
        expect(names).toEqual(
            [...names].sort((a, b) =>
                a.toLowerCase().localeCompare(b.toLowerCase()),
            ),
        );
    });

    it('sorts on the company of the shop customer, ignoring case', () => {
        const companies = sortedBy(customerSortKey).map(
            (s) => s.shop.customer.companyName,
        );
        // A shop without customer details (still initial) sorts first.
        expect(companies[0]).toBe('');
        expect(companies.indexOf('Bakkerij De Korst')).toBeLessThan(
            companies.indexOf('Kaashandel Van Dam'),
        );
    });

    it('sorts on the displayed domain, without the scheme; no domain first', () => {
        const sorted = sortedBy(domainSortKey);
        expect(sorted[0].shop.vercel.externalUrl).toBe('');
        expect(sorted[1].shop.vercel.externalUrl).toBe(
            'https://bakery-old.example',
        );
        expect(domainSortKey(sorted[1]).startsWith('http')).toBe(false);
    });

    it('sorts on lifecycle: initial, provisioning, active, terminated', () => {
        const statuses = sortedBy(statusSortKey).map((s) => s.status);
        const firstIndex = (status: string) =>
            statuses.indexOf(status as never);
        expect(firstIndex('initial')).toBeLessThan(firstIndex('provisioning'));
        expect(firstIndex('provisioning')).toBeLessThan(firstIndex('active'));
        expect(firstIndex('active')).toBeLessThan(firstIndex('terminated'));
    });

    it('puts out-of-sync shops before in-sync ones within a status', () => {
        const active = sortedBy(statusSortKey).filter(
            (s) => s.status === 'active',
        );
        const firstInSync = active.findIndex((s) => s.insync);
        expect(firstInSync).toBeGreaterThan(0);
        expect(active.slice(0, firstInSync).every((s) => !s.insync)).toBe(true);
        expect(active.slice(firstInSync).every((s) => s.insync)).toBe(true);
    });
});
