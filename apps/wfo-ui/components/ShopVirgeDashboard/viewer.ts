import { ADMIN_GROUP } from '../../policy/groupPolicy';
import { ShopVirgeMsp } from './types';

/**
 * Who is looking at the dashboard: an admin, or anyone else, who is treated as a managed service
 * partner. The partner and shop data is already confined by the backend per login (tenant filter
 * on the GraphQL subscriptions, formatics/security/graphql.py): a partner receives only its own
 * MSP and the shops linked to it. This only decides what the page shows (partner panel, the
 * partner column, the available actions). Never rely on it for access control.
 */
export type Viewer =
    | { kind: 'admin' }
    /** `msp` is the partner's own MSP; null while nothing (or nothing unambiguous) was returned. */
    | { kind: 'msp'; msp: ShopVirgeMsp | null };

export type ViewerIdentity = {
    groups: string[];
    authActive: boolean;
};

export const resolveViewer = (
    { groups, authActive }: ViewerIdentity,
    msps: ShopVirgeMsp[],
): Viewer => {
    // Without authentication there is no partner to scope to (same rule as isAllowedForGroups).
    if (!authActive) {
        return { kind: 'admin' };
    }
    if (groups.some((group) => group.toLowerCase() === ADMIN_GROUP)) {
        return { kind: 'admin' };
    }
    // A partner gets exactly its own MSP. Anything else is not a state to show data in.
    return { kind: 'msp', msp: msps.length === 1 ? msps[0] : null };
};
