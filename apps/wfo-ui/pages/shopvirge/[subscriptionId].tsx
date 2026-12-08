import React from 'react';

import { useRouter } from 'next/router';

import { WfoPolicyRenderPageFallback } from '@orchestrator-ui/orchestrator-ui-components';

import { ShopVirgeShopOverview } from '@/components/ShopVirgeShopOverview';
import { SHOPVIRGE_DASHBOARD_RESOURCE } from '@/policy/groupPolicy';

export default function ShopVirgeShopOverviewPage() {
    const { query } = useRouter();
    // The id is undefined during the first render of a dynamic page.
    const subscriptionId =
        typeof query.subscriptionId === 'string'
            ? query.subscriptionId
            : undefined;

    return (
        <WfoPolicyRenderPageFallback resource={SHOPVIRGE_DASHBOARD_RESOURCE}>
            <ShopVirgeShopOverview subscriptionId={subscriptionId} />
        </WfoPolicyRenderPageFallback>
    );
}
