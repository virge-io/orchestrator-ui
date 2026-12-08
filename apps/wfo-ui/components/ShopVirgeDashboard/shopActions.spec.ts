import { describe, expect, it } from '@jest/globals';

import { SHOP_BAKERY, SHOP_BAKERY_OLD } from './dashboardFixtures';
import { actionsFor } from './shopActions';

const workflows = (...args: Parameters<typeof actionsFor>) =>
    actionsFor(...args).map((a) => a.workflow);

describe('actionsFor', () => {
    it('offers an admin every shop workflow', () => {
        expect(workflows(SHOP_BAKERY, true)).toEqual([
            'modify_shop',
            'modify_shop_frontend',
            'validate_shop',
            'terminate_shop',
        ]);
    });

    it('offers a partner only the workflows the backend lets it start', () => {
        expect(workflows(SHOP_BAKERY, false)).toEqual(['modify_shop']);
    });

    it('does not offer to terminate a terminated shop', () => {
        expect(workflows(SHOP_BAKERY_OLD, true)).not.toContain(
            'terminate_shop',
        );
    });
});
