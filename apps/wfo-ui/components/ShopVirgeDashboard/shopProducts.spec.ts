import { describe, expect, it } from '@jest/globals';

import {
    ShopProductsResponse,
    createShopPath,
    toShopProducts,
} from './shopProducts';

const product = (
    productId: string,
    shopType: string | null,
    overrides: Partial<{ productType: string; status: string }> = {},
) => ({
    productId,
    productType: 'Shop',
    status: 'ACTIVE',
    fixedInputs: shopType ? [{ name: 'shop_type', value: shopType }] : [],
    ...overrides,
});

const response = (
    page: ShopProductsResponse['products']['page'],
): ShopProductsResponse => ({ products: { page } });

describe('toShopProducts', () => {
    it('maps the active Shop products by their shop_type fixed input', () => {
        expect(
            toShopProducts(
                response([
                    product('one', 'One language'),
                    product('multi', 'Multilingual'),
                ]),
            ),
        ).toEqual({ 'One language': 'one', Multilingual: 'multi' });
    });

    it('ignores other product types, inactive products and unknown flavours', () => {
        expect(
            toShopProducts(
                response([
                    product('msp', 'One language', {
                        productType: 'ManagedServicePartner',
                    }),
                    product('old', 'Multilingual', { status: 'END_OF_LIFE' }),
                    product('odd', 'Something else'),
                    product('none', null),
                ]),
            ),
        ).toEqual({});
    });
});

describe('createShopPath', () => {
    it('starts create_shop with the product preselected', () => {
        expect(createShopPath('a b')).toBe(
            '/workflows/new/create_shop?productId=a%20b',
        );
    });
});
