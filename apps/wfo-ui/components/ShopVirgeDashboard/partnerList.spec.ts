import { describe, expect, it } from '@jest/globals';

import {
    FIXTURE_MSPS,
    FIXTURE_SHOPS,
    MSP_ACME,
    SHOP_BAKERY,
    SHOP_BAKERY_OLD,
    SHOP_BIKES,
    makeShop,
} from './dashboardFixtures';
import {
    DIRECT_LABEL,
    buildPartnerList,
    isPartnerListEmpty,
} from './partnerList';

describe('buildPartnerList', () => {
    const list = buildPartnerList(FIXTURE_MSPS, FIXTURE_SHOPS);

    it('lists the partners by company name', () => {
        expect(list.partners.map((p) => p.msp.companyName)).toEqual([
            'Acme Partners',
            'Bravo Digital',
            'Cleanroom B.V.',
        ]);
    });

    it('counts live and total shops per partner, terminated shops not counted', () => {
        expect(list.partners.map((p) => p.count)).toEqual([
            { live: 1, total: 2 },
            { live: 0, total: 1 },
            { live: 0, total: 0 },
        ]);
    });

    it('adds the direct entry with the shops linked to no partner', () => {
        expect(list.direct).toEqual({ count: { live: 1, total: 2 } });
    });

    it('does not mutate the partners it is given', () => {
        expect(FIXTURE_MSPS.map((m) => m.mspId)).toEqual([
            'msp-bravo',
            'msp-clean',
            'msp-acme',
        ]);
    });

    it('leaves out the direct entry when there are no direct shops', () => {
        // What a partner login receives: its own MSP and shops.
        const own = buildPartnerList(
            [MSP_ACME],
            [SHOP_BAKERY, SHOP_BIKES, SHOP_BAKERY_OLD],
        );

        expect(own.direct).toBeNull();
        expect(own.partners).toHaveLength(1);
    });

    it('still shows the direct entry when its only shop is terminated', () => {
        const only = buildPartnerList(
            [],
            [makeShop('gone', { status: 'terminated' })],
        );

        expect(only.direct).toEqual({ count: { live: 0, total: 0 } });
    });
});

describe('buildPartnerList search', () => {
    it('narrows the partners on the company name, ignoring case', () => {
        const list = buildPartnerList(FIXTURE_MSPS, FIXTURE_SHOPS, ' BRA ');

        expect(list.partners.map((p) => p.msp.mspId)).toEqual(['msp-bravo']);
        expect(list.direct).toBeNull();
    });

    it('keeps the counts of a partner whatever is searched', () => {
        const [acme] = buildPartnerList(
            FIXTURE_MSPS,
            FIXTURE_SHOPS,
            'acme',
        ).partners;

        expect(acme.count).toEqual({ live: 1, total: 2 });
    });

    it('finds the direct entry by its label', () => {
        const list = buildPartnerList(FIXTURE_MSPS, FIXTURE_SHOPS, 'formatics');

        expect(list.partners).toEqual([]);
        expect(list.direct).not.toBeNull();
        expect(DIRECT_LABEL.toLowerCase()).toContain('formatics');
    });

    it('is empty when nothing matches', () => {
        expect(
            isPartnerListEmpty(
                buildPartnerList(FIXTURE_MSPS, FIXTURE_SHOPS, 'zzz'),
            ),
        ).toBe(true);
        expect(
            isPartnerListEmpty(buildPartnerList(FIXTURE_MSPS, FIXTURE_SHOPS)),
        ).toBe(false);
    });
});
