import { describe, expect, it, jest } from '@jest/globals';

import { FIXTURE_MSPS, MSP_ACME } from './dashboardFixtures';

// The policy module only needs the resource IDs; the UI library runs in Next.js.
jest.mock('@orchestrator-ui/orchestrator-ui-components', () => ({
    PolicyResource: {},
}));

const { resolveViewer } =
    jest.requireActual<typeof import('./viewer')>('./viewer');

describe('resolveViewer', () => {
    it('treats everyone as admin when authentication is off', () => {
        expect(
            resolveViewer({ groups: [], authActive: false }, FIXTURE_MSPS),
        ).toEqual({ kind: 'admin' });
    });

    it('recognises admins, case-insensitively', () => {
        for (const groups of [['admins'], ['Admins'], ['x', 'ADMINS']]) {
            expect(
                resolveViewer({ groups, authActive: true }, FIXTURE_MSPS),
            ).toEqual({ kind: 'admin' });
        }
    });

    it('lets an admin who is also a partner stay admin', () => {
        expect(
            resolveViewer(
                { groups: ['shopvirge-msp', 'admins'], authActive: true },
                [MSP_ACME],
            ),
        ).toEqual({ kind: 'admin' });
    });

    it('takes the single MSP the backend returned as the partner', () => {
        expect(
            resolveViewer({ groups: ['shopvirge-msp'], authActive: true }, [
                MSP_ACME,
            ]),
        ).toEqual({ kind: 'msp', msp: MSP_ACME });
    });

    it('gives a partner without a returned MSP no partner', () => {
        expect(
            resolveViewer({ groups: ['shopvirge-msp'], authActive: true }, []),
        ).toEqual({ kind: 'msp', msp: null });
    });

    it('does not guess a partner when several MSPs came back', () => {
        // Not something the backend does for a partner; the UI must not pick one at random.
        expect(
            resolveViewer(
                { groups: ['shopvirge-msp'], authActive: true },
                FIXTURE_MSPS,
            ),
        ).toEqual({ kind: 'msp', msp: null });
    });

    it('never treats a user in no or another group as admin', () => {
        for (const groups of [[], ['other']]) {
            expect(
                resolveViewer({ groups, authActive: true }, FIXTURE_MSPS).kind,
            ).toBe('msp');
        }
    });
});
