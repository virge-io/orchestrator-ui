import { useContext, useMemo } from 'react';

import {
    OrchestratorConfigContext,
    useWfoSession,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WfoGroupSession } from '@/components/WfoGroupAuth/WfoGroupAuth';

import { ShopVirgeMsp } from './types';
import { Viewer, resolveViewer } from './viewer';

/** Who is logged in: an admin, or a managed service partner found by the Cognito `sub` of the session. */
export const useShopVirgeViewer = (msps: ShopVirgeMsp[]): Viewer => {
    const { authActive } = useContext(OrchestratorConfigContext);
    const { session } = useWfoSession();
    const groups = (session as WfoGroupSession | null)?.groups;
    const sub = session?.profile?.sub;

    return useMemo(
        () => resolveViewer({ groups: groups ?? [], sub, authActive }, msps),
        [groups, sub, authActive, msps],
    );
};
