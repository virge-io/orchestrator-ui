import React, { FC } from 'react';

import {
    EuiDescriptionList,
    EuiImage,
    EuiPanel,
    EuiSpacer,
    EuiText,
} from '@elastic/eui';

import { formatCount, formatEuro } from './overviewFormat';
import { ShopOverview } from './types';

/** The right column: the shop logo and the less useful figures. */
export const ShopOverviewStats: FC<{ overview: ShopOverview }> = ({
    overview,
}) => {
    const { logoUrl, shopName, stats } = overview;

    return (
        <div data-testid="shopvirge-overview-stats">
            <EuiPanel
                hasBorder
                hasShadow={false}
                paddingSize="m"
                css={{
                    width: 256,
                    maxWidth: '100%',
                    height: 128,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                {logoUrl ? (
                    <EuiImage
                        src={logoUrl}
                        alt={`Logo of ${shopName}`}
                        size="original"
                        css={{ maxHeight: 96, objectFit: 'contain' }}
                    />
                ) : (
                    <EuiText size="s" color="subdued">
                        No logo
                    </EuiText>
                )}
            </EuiPanel>
            <EuiSpacer size="l" />
            <EuiDescriptionList
                compressed
                listItems={[
                    {
                        title: 'Products',
                        description: formatCount(stats.productCount),
                    },
                    {
                        title: 'Orders, last 30 days',
                        description: formatCount(stats.ordersLast30Days),
                    },
                    {
                        title: 'Revenue, last 30 days',
                        description: formatEuro(stats.revenueLast30Days),
                    },
                ]}
            />
        </div>
    );
};
