// The Shop products a new shop can be created from, and the URL that starts create_shop for one.
import { ShopType } from './types';

export const CREATE_SHOP_WORKFLOW = 'create_shop';

// The backend only lets a partner see the Shop and ManagedServicePartner products (the `products`
// root field is narrowed per login in wfo-backend-formatics), so this works for both kinds of login.
export const shopProductsQuery = `query ShopVirgeProducts {
    products(first: 100) {
        page {
            productId
            productType
            status
            fixedInputs { name value }
        }
    }
}`;

type RawProduct = {
    productId: string;
    productType: string;
    status: string;
    fixedInputs: { name: string; value: string }[];
};

export type ShopProductsResponse = {
    products: { page: RawProduct[] };
};

/** The product id per shop flavour. A flavour without an active product is absent. */
export type ShopProducts = Partial<Record<ShopType, string>>;

/**
 * Matches on the `shop_type` fixed input, like the backend (`product_id_for_shop_type`): the
 * product names were renamed before, the fixed input is what identifies the flavour.
 */
export const toShopProducts = (
    response: ShopProductsResponse,
): ShopProducts => {
    const result: ShopProducts = {};
    for (const product of response.products.page) {
        if (
            product.productType !== 'Shop' ||
            product.status.toLowerCase() !== 'active'
        ) {
            continue;
        }
        const shopType = product.fixedInputs.find(
            ({ name }) => name === 'shop_type',
        )?.value;
        if (shopType === 'One language' || shopType === 'Multilingual') {
            result[shopType] = product.productId;
        }
    }
    return result;
};

/** The WFO page that starts create_shop with the product preselected. */
export const createShopPath = (productId: string): string =>
    `/workflows/new/${CREATE_SHOP_WORKFLOW}?productId=${encodeURIComponent(productId)}`;
