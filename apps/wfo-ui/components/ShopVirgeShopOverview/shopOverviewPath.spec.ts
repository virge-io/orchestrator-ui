import { describe, expect, it } from '@jest/globals';

import { shopOverviewPath } from './shopOverviewPath';

describe('shopOverviewPath', () => {
    it('points at the overview route of the Formatics backend', () => {
        expect(shopOverviewPath('0b3c2c6e-3f5a-4d57-9c1e-0a1b2c3d4e5f')).toBe(
            'shopvirge/shops/0b3c2c6e-3f5a-4d57-9c1e-0a1b2c3d4e5f/overview',
        );
    });

    it('cannot be used to reach another route through the id', () => {
        expect(shopOverviewPath('../processes')).toBe(
            'shopvirge/shops/..%2Fprocesses/overview',
        );
    });
});
