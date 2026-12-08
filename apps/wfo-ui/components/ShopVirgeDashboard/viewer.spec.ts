import { describe, expect, it, jest } from '@jest/globals';

import { STUB_CUSTOMERS, STUB_MSPS, STUB_SHOPS } from './stubData';

// The policy module only needs the resource IDs; the UI library runs in Next.js.
jest.mock('@orchestrator-ui/orchestrator-ui-components', () => ({
    PolicyResource: {},
}));

const { resolveViewer, scopeForViewer } =
    jest.requireActual<typeof import('./viewer')>('./viewer');

const data = { msps: STUB_MSPS, customers: STUB_CUSTOMERS, shops: STUB_SHOPS };

describe('resolveViewer', () => {
    it('treats everyone as admin when authentication is off', () => {
        expect(
            resolveViewer({ groups: [], authActive: false }, STUB_MSPS),
        ).toEqual({ kind: 'admin' });
    });

    it('recognises admins, case-insensitively', () => {
        for (const groups of [['admins'], ['Admins'], ['x', 'ADMINS']]) {
            expect(
                resolveViewer({ groups, authActive: true }, STUB_MSPS),
            ).toEqual({ kind: 'admin' });
        }
    });

    it('lets an admin who is also a partner stay admin', () => {
        expect(
            resolveViewer(
                {
                    groups: ['shopvirge-msp', 'admins'],
                    sub: 'stub-sub-msp-001',
                    authActive: true,
                },
                STUB_MSPS,
            ),
        ).toEqual({ kind: 'admin' });
    });

    it('maps a partner to its MSP by the Cognito sub', () => {
        const viewer = resolveViewer(
            {
                groups: ['shopvirge-msp'],
                sub: 'stub-sub-msp-001',
                authActive: true,
            },
            STUB_MSPS,
        );
        expect(viewer).toEqual({
            kind: 'msp',
            msp: STUB_MSPS.find((m) => m.mspId === 'msp-001'),
        });
    });

    it('gives a partner with an unknown or missing sub no MSP', () => {
        for (const sub of ['someone-else', '', undefined]) {
            expect(
                resolveViewer(
                    { groups: ['shopvirge-msp'], sub, authActive: true },
                    STUB_MSPS,
                ),
            ).toEqual({ kind: 'msp', msp: null });
        }
    });

    it('never gives admin data to a user in no group', () => {
        expect(
            resolveViewer(
                { groups: [], sub: 'stub-sub-msp-001', authActive: true },
                STUB_MSPS,
            ).kind,
        ).toBe('msp');
        expect(
            resolveViewer({ groups: ['other'], authActive: true }, STUB_MSPS),
        ).toEqual({ kind: 'msp', msp: null });
    });
});

describe('scopeForViewer', () => {
    const msp001 = STUB_MSPS.find((m) => m.mspId === 'msp-001')!;

    it('shows an admin everything', () => {
        expect(scopeForViewer({ kind: 'admin' }, data)).toEqual(data);
    });

    it('shows a partner only its own customers and shops, without a partner level', () => {
        const scoped = scopeForViewer({ kind: 'msp', msp: msp001 }, data);

        expect(scoped.msps).toEqual([]);
        expect(scoped.customers.map((c) => c.customerBlockId)).toEqual([
            'cust-002',
            'cust-003',
            'cust-005',
        ]);
        expect(scoped.shops).toHaveLength(6);
        expect(
            scoped.shops.every((s) =>
                ['cust-002', 'cust-003', 'cust-005'].includes(
                    s.customerBlockId,
                ),
            ),
        ).toBe(true);
    });

    it("never shows another partner's or a direct customer's shops", () => {
        const names = scopeForViewer(
            { kind: 'msp', msp: msp001 },
            data,
        ).shops.map((s) => s.shop.shopName);

        expect(names).not.toContain('Nordic Outdoor'); // msp-002
        expect(names).not.toContain('JVJ Selection'); // direct customer
    });

    it('shows a partner without customers nothing', () => {
        const msp003 = STUB_MSPS.find((m) => m.mspId === 'msp-003')!;
        expect(scopeForViewer({ kind: 'msp', msp: msp003 }, data)).toEqual({
            msps: [],
            customers: [],
            shops: [],
        });
    });

    it('shows a partner login without a matching MSP nothing', () => {
        expect(scopeForViewer({ kind: 'msp', msp: null }, data)).toEqual({
            msps: [],
            customers: [],
            shops: [],
        });
    });
});
