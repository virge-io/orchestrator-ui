import { describe, expect, it, jest } from '@jest/globals';

// The policy tests use only the resource IDs. The UI library runs in Next.js.
jest.mock('@orchestrator-ui/orchestrator-ui-components', () => ({
    PolicyResource: {
        NAVIGATION_SUBSCRIPTIONS: 'subscriptions',
        NAVIGATION_WORKFLOWS: 'workflows',
        NAVIGATION_METADATA: 'metadata',
        NAVIGATION_SETTINGS: 'settings',
        PROCESS_DETAILS: 'process-details',
        PROCESS_RELATED_SUBSCRIPTIONS: 'process-related-subscriptions',
        PROCESS_USER_INPUT: 'process-user-input',
        SUBSCRIPTION_CREATE: 'subscription-create',
        SUBSCRIPTION_MODIFY: 'subscription-modify',
    },
}));

const { PolicyResource } = jest.requireMock<
    typeof import('@orchestrator-ui/orchestrator-ui-components')
>('@orchestrator-ui/orchestrator-ui-components');
const { SHOPVIRGE_DASHBOARD_RESOURCE, groupsFromToken, isAllowedForGroups } =
    jest.requireActual<typeof import('./groupPolicy')>('./groupPolicy');

const token = (claims: object) =>
    `h.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.s`;

describe('isAllowedForGroups', () => {
    it('allows everything without auth and for admins', () => {
        expect(
            isAllowedForGroups([], false, PolicyResource.NAVIGATION_SETTINGS),
        ).toBe(true);
        expect(
            isAllowedForGroups(
                ['Admins'],
                true,
                PolicyResource.NAVIGATION_SETTINGS,
            ),
        ).toBe(true);
    });

    it('limits a managed service partner', () => {
        const msp = ['shopvirge-msp'];
        expect(
            isAllowedForGroups(msp, true, PolicyResource.SUBSCRIPTION_MODIFY),
        ).toBe(true);
        expect(
            isAllowedForGroups(msp, true, PolicyResource.NAVIGATION_METADATA),
        ).toBe(false);
        expect(
            isAllowedForGroups(msp, true, PolicyResource.NAVIGATION_SETTINGS),
        ).toBe(false);
        expect(isAllowedForGroups(msp, true)).toBe(true);
    });

    it('shows the ShopVirge dashboard to admins and partners only', () => {
        expect(
            isAllowedForGroups(['admins'], true, SHOPVIRGE_DASHBOARD_RESOURCE),
        ).toBe(true);
        expect(
            isAllowedForGroups(
                ['shopvirge-msp'],
                true,
                SHOPVIRGE_DASHBOARD_RESOURCE,
            ),
        ).toBe(true);
        expect(
            isAllowedForGroups(['other'], true, SHOPVIRGE_DASHBOARD_RESOURCE),
        ).toBe(false);
    });

    it('denies a user in neither group', () => {
        expect(
            isAllowedForGroups(
                ['other'],
                true,
                PolicyResource.NAVIGATION_WORKFLOWS,
            ),
        ).toBe(false);
    });
});

describe('groupsFromToken', () => {
    it('reads the cognito groups claim', () => {
        expect(
            groupsFromToken(token({ 'cognito:groups': ['shopvirge-msp'] })),
        ).toEqual(['shopvirge-msp']);
        expect(groupsFromToken(token({}))).toEqual([]);
        expect(groupsFromToken('not-a-jwt')).toEqual([]);
        expect(groupsFromToken(undefined)).toEqual([]);
    });
});
