import React from 'react';

import { WfoPolicyRenderPageFallback } from '@orchestrator-ui/orchestrator-ui-components';

import { ShopVirgeDashboard } from '@/components/ShopVirgeDashboard';
import { SHOPVIRGE_DASHBOARD_RESOURCE } from '@/policy/groupPolicy';

export default function ShopVirgePage() {
    return (
        <WfoPolicyRenderPageFallback resource={SHOPVIRGE_DASHBOARD_RESOURCE}>
            <ShopVirgeDashboard />
        </WfoPolicyRenderPageFallback>
    );
}
