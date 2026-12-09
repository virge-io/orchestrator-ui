import React, { FC } from 'react';

import { EuiDescriptionList } from '@elastic/eui';

import { formatCount, formatEuro, lowerBound } from './overviewFormat';
import { ShopOverviewStats as ShopOverviewStatsData } from './types';

/** The right column: the less useful figures. */
export const ShopOverviewStats: FC<{ stats: ShopOverviewStatsData }> = ({
    stats,
}) => (
    <div data-testid="shopvirge-overview-stats">
        <EuiDescriptionList
            compressed
            listItems={[
                {
                    title: 'Products',
                    description: formatCount(stats.productCount),
                },
                {
                    title: 'Orders, last 30 days',
                    description: lowerBound(
                        formatCount(stats.ordersLast30Days),
                        stats.ordersLast30Days,
                        stats.capped,
                    ),
                },
                {
                    title: 'Revenue, last 30 days',
                    description: lowerBound(
                        formatEuro(stats.revenueLast30Days),
                        stats.revenueLast30Days,
                        stats.capped,
                    ),
                },
            ]}
        />
    </div>
);
