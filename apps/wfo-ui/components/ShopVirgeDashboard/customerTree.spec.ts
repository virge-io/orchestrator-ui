import { describe, expect, it } from '@jest/globals';

import {
    buildCustomerTree,
    customerIdsOfMsp,
    isTreeEmpty,
} from './customerTree';
import { STUB_CUSTOMERS, STUB_MSPS } from './stubData';

const ids = (customers: { customerBlockId: string }[]) =>
    customers.map((c) => c.customerBlockId);

describe('buildCustomerTree', () => {
    it('puts customers under their MSP and keeps the others as direct customers', () => {
        const tree = buildCustomerTree(STUB_MSPS, STUB_CUSTOMERS);

        expect(tree.msps.map((m) => m.msp.mspId)).toEqual([
            'msp-001',
            'msp-002',
            'msp-003',
        ]);
        expect(ids(tree.msps[0].customers)).toEqual([
            'cust-002',
            'cust-003',
            'cust-005',
        ]);
        expect(ids(tree.msps[1].customers)).toEqual(['cust-004', 'cust-007']);
        // An MSP without customers stays in the tree.
        expect(tree.msps[2].customers).toEqual([]);
        expect(ids(tree.directCustomers)).toEqual([
            'cust-001',
            'cust-006',
            'cust-008',
        ]);
    });

    it('lists every customer exactly once', () => {
        const tree = buildCustomerTree(STUB_MSPS, STUB_CUSTOMERS);
        const all = [
            ...tree.msps.flatMap((m) => ids(m.customers)),
            ...ids(tree.directCustomers),
        ];
        expect([...all].sort()).toEqual(ids(STUB_CUSTOMERS).sort());
    });

    it('keeps an MSP with only the matching customers when a customer matches', () => {
        const tree = buildCustomerTree(STUB_MSPS, STUB_CUSTOMERS, 'amadeo');

        expect(tree.msps.map((m) => m.msp.mspId)).toEqual(['msp-001']);
        expect(ids(tree.msps[0].customers)).toEqual(['cust-002']);
        expect(tree.directCustomers).toEqual([]);
    });

    it('keeps all customers of an MSP that matches itself', () => {
        const tree = buildCustomerTree(STUB_MSPS, STUB_CUSTOMERS, 'WEBWINKEL');

        expect(tree.msps.map((m) => m.msp.mspId)).toEqual(['msp-001']);
        expect(ids(tree.msps[0].customers)).toEqual([
            'cust-002',
            'cust-003',
            'cust-005',
        ]);
    });

    it('finds direct customers and an MSP without customers', () => {
        const direct = buildCustomerTree(STUB_MSPS, STUB_CUSTOMERS, 'jvj');
        expect(direct.msps).toEqual([]);
        expect(ids(direct.directCustomers)).toEqual(['cust-001']);

        const empty = buildCustomerTree(
            STUB_MSPS,
            STUB_CUSTOMERS,
            'noorderlicht',
        );
        expect(empty.msps.map((m) => m.msp.mspId)).toEqual(['msp-003']);
        expect(empty.msps[0].customers).toEqual([]);
    });

    it('treats a customer of an unknown MSP as a direct customer', () => {
        const orphan = { ...STUB_CUSTOMERS[0], mspId: 'msp-unknown' };
        const tree = buildCustomerTree(STUB_MSPS, [orphan]);

        expect(ids(tree.directCustomers)).toEqual([orphan.customerBlockId]);
        expect(tree.msps.every((m) => m.customers.length === 0)).toBe(true);
    });

    it('reports an empty tree when nothing matches', () => {
        expect(
            isTreeEmpty(
                buildCustomerTree(STUB_MSPS, STUB_CUSTOMERS, 'zzz-none'),
            ),
        ).toBe(true);
        expect(isTreeEmpty(buildCustomerTree(STUB_MSPS, STUB_CUSTOMERS))).toBe(
            false,
        );
    });
});

describe('customerIdsOfMsp', () => {
    it('returns the customers that fall under an MSP', () => {
        expect(customerIdsOfMsp(STUB_CUSTOMERS, 'msp-002')).toEqual([
            'cust-004',
            'cust-007',
        ]);
        expect(customerIdsOfMsp(STUB_CUSTOMERS, 'msp-003')).toEqual([]);
    });
});
