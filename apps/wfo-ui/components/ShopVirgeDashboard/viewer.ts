import { ADMIN_GROUP } from '../../policy/groupPolicy';
import { ShopVirgeCustomer, ShopVirgeMsp, ShopVirgeShop } from './types';

/**
 * Who is looking at the dashboard. An admin sees every partner, customer and shop. Anyone else is
 * treated as a managed service partner: they see only the customers and shops of their own MSP,
 * found by the Cognito `sub` of their login, and nothing at all when no MSP matches.
 *
 * The real separation is made by the backend (tenant scoping on `customer_id`); this mirrors it
 * so the UI shows the right thing. Never rely on this for access control.
 */
export type Viewer =
    | { kind: 'admin' }
    | { kind: 'msp'; msp: ShopVirgeMsp | null };

export type ViewerIdentity = {
    groups: string[];
    /** The Cognito `sub` of the logged-in user. */
    sub?: string;
    authActive: boolean;
};

export const resolveViewer = (
    { groups, sub, authActive }: ViewerIdentity,
    msps: ShopVirgeMsp[],
): Viewer => {
    // Without authentication there is no partner to scope to (same rule as isAllowedForGroups).
    if (!authActive) {
        return { kind: 'admin' };
    }
    if (groups.some((group) => group.toLowerCase() === ADMIN_GROUP)) {
        return { kind: 'admin' };
    }
    const msp = sub ? msps.find((m) => m.cognitoSub === sub) : undefined;
    return { kind: 'msp', msp: msp ?? null };
};

export type DashboardData = {
    msps: ShopVirgeMsp[];
    customers: ShopVirgeCustomer[];
    shops: ShopVirgeShop[];
};

/** The part of the data the viewer may see. A partner has no partner level: just its own customers. */
export const scopeForViewer = (
    viewer: Viewer,
    { msps, customers, shops }: DashboardData,
): DashboardData => {
    if (viewer.kind === 'admin') {
        return { msps, customers, shops };
    }
    if (!viewer.msp) {
        return { msps: [], customers: [], shops: [] };
    }
    const ownCustomers = customers.filter((c) => c.mspId === viewer.msp?.mspId);
    const ownIds = new Set(ownCustomers.map((c) => c.customerBlockId));
    return {
        msps: [],
        customers: ownCustomers,
        shops: shops.filter((s) => ownIds.has(s.customerBlockId)),
    };
};
