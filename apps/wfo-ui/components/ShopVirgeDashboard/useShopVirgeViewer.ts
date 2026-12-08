import { useContext, useMemo } from 'react';

import {
    OrchestratorConfigContext,
    useWfoSession,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WfoGroupSession } from '@/components/WfoGroupAuth/WfoGroupAuth';

import { ShopVirgeMsp } from './types';
import { Viewer, resolveViewer } from './viewer';

/** Who is logged in: an admin, or a managed service partner (whose own MSP is the one the backend returned). */
export const useShopVirgeViewer = (msps: ShopVirgeMsp[]): Viewer => {
    const { authActive } = useContext(OrchestratorConfigContext);
    const { session } = useWfoSession();
    const groups = (session as WfoGroupSession | null)?.groups;

    return useMemo(
        () => resolveViewer({ groups: groups ?? [], authActive }, msps),
        [groups, authActive, msps],
    );
};
