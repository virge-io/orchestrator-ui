import { describe, expect, it } from '@jest/globals';

import { buildCustomerList } from './customerList';
import { filterShops } from './filterShops';
import { EMPTY_FILTERS, ShopVirgeShop } from './types';

const shop = (
    subscriptionId: string,
    companyName: string,
    shopName: string,
    status: ShopVirgeShop['status'] = 'active',
): ShopVirgeShop =>
    ({
        subscriptionId,
        status,
        shop: {
            shopName,
            shopMode: 'production',
            customer: { companyName },
        },
    }) as ShopVirgeShop;

const shops = [
    shop('2', 'Zeta BV', 'Zeta shop'),
    shop('1', 'Alpha BV', 'Alpha shop'),
    shop('3', 'Gamma BV', 'Gamma shop', 'terminated'),
];

describe('buildCustomerList', () => {
    it('lists one customer per shop, by company name', () => {
        expect(buildCustomerList(shops).map((c) => c.companyName)).toEqual([
            'Alpha BV',
            'Gamma BV',
            'Zeta BV',
        ]);
    });

    it('counts live and total shops per customer, terminated not counted', () => {
        const [alpha, gamma] = buildCustomerList(shops);
        expect(alpha.count).toEqual({ live: 1, total: 1 });
        expect(gamma.count).toEqual({ live: 0, total: 0 });
    });

    it('narrows on company name or shop name', () => {
        expect(
            buildCustomerList(shops, ' zeta ').map((c) => c.companyName),
        ).toEqual(['Zeta BV']);
        expect(
            buildCustomerList(shops, 'alpha shop').map((c) => c.companyName),
        ).toEqual(['Alpha BV']);
    });
});

describe('filterShops with a customer selection', () => {
    it('keeps only the shop(s) of that customer', () => {
        expect(
            filterShops(shops, EMPTY_FILTERS, {
                type: 'customer',
                customerKey: '1',
            }).map((s) => s.subscriptionId),
        ).toEqual(['1']);
    });
});
