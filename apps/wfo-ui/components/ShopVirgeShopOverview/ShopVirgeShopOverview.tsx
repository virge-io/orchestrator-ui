import React, { FC } from 'react';

import {
    EuiBadge,
    EuiButton,
    EuiEmptyPrompt,
    EuiFlexGroup,
    EuiFlexItem,
    EuiLink,
    EuiLoadingSpinner,
    EuiSpacer,
} from '@elastic/eui';
import {
    SubscriptionStatus,
    WfoContentHeader,
    WfoSubscriptionStatusBadge,
    WfoSubscriptionSyncStatusBadge,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ShopVirgeShopActions } from '../ShopVirgeDashboard/ShopVirgeShopActions';
import { useShopVirgeViewer } from '../ShopVirgeDashboard/useShopVirgeViewer';
import { ShopOverviewDetails } from './ShopOverviewDetails';
import { ShopOverviewLogo } from './ShopOverviewLogo';
import { ShopOverviewStats } from './ShopOverviewStats';
import { ShopOverviewTexts } from './ShopOverviewTexts';
import { useRouterLink } from './useRouterLink';
import { useShopVirgeShopOverview } from './useShopVirgeShopOverview';

export const PATH_SHOPVIRGE_OVERVIEW = '/shopvirge';

type ShopVirgeShopOverviewProps = {
    subscriptionId: string | undefined;
};

export const ShopVirgeShopOverview: FC<ShopVirgeShopOverviewProps> = ({
    subscriptionId,
}) => {
    const { data, isLoading, error, refetch } =
        useShopVirgeShopOverview(subscriptionId);
    // Only admin or partner matters here: the partner's MSP is not needed, so no MSP list.
    const viewer = useShopVirgeViewer([]);
    const routerLink = useRouterLink();

    const backLink = (
        <EuiLink
            {...routerLink(PATH_SHOPVIRGE_OVERVIEW)}
            data-testid="shopvirge-overview-back"
        >
            ← Return to overview
        </EuiLink>
    );

    if (isLoading) {
        return (
            <EuiEmptyPrompt
                data-testid="shopvirge-overview-loading"
                icon={<EuiLoadingSpinner size="xl" />}
                title={<h2>Loading shop</h2>}
            />
        );
    }

    if (error || !data) {
        return (
            <>
                {backLink}
                <EuiEmptyPrompt
                    data-testid="shopvirge-overview-error"
                    iconType="warning"
                    color="danger"
                    title={<h2>The shop could not be loaded</h2>}
                    body={<p>The WFO backend did not return this shop.</p>}
                    actions={
                        <EuiButton color="danger" onClick={() => refetch()}>
                            Try again
                        </EuiButton>
                    }
                />
            </>
        );
    }

    return (
        <>
            <WfoContentHeader
                title={`ShopVirge - ${data.shopName} - ${data.shopId}`}
                subtitle={
                    <EuiFlexGroup
                        gutterSize="s"
                        alignItems="center"
                        responsive={false}
                        wrap
                    >
                        <EuiFlexItem grow={false}>
                            {/* ShopLifecycle values equal the library's SubscriptionStatus values. */}
                            <WfoSubscriptionStatusBadge
                                status={data.status as SubscriptionStatus}
                            />
                        </EuiFlexItem>
                        <EuiFlexItem
                            grow={false}
                            data-testid="shopvirge-overview-sync"
                            data-insync={data.insync}
                        >
                            {/* The same pill the subscription page shows in its header. */}
                            <WfoSubscriptionSyncStatusBadge
                                insync={data.insync}
                            />
                        </EuiFlexItem>
                        <EuiFlexItem grow={false}>
                            <EuiBadge
                                color={
                                    data.shopMode === 'production'
                                        ? 'primary'
                                        : 'hollow'
                                }
                            >
                                {data.shopMode}
                            </EuiBadge>
                        </EuiFlexItem>
                    </EuiFlexGroup>
                }
            >
                <EuiFlexGroup gutterSize="s" responsive={false}>
                    <EuiFlexItem grow={false}>
                        <EuiButton
                            iconType="link"
                            data-testid="shopvirge-overview-subscription"
                            {...routerLink(
                                `/subscriptions/${data.subscriptionId}`,
                            )}
                        >
                            Subscription
                        </EuiButton>
                    </EuiFlexItem>
                    <EuiFlexItem grow={false}>
                        <ShopVirgeShopActions
                            shop={{
                                status: data.status,
                                shop: {
                                    shopName: data.shopName,
                                    shopId: data.shopId,
                                },
                            }}
                            admin={viewer.kind === 'admin'}
                            display="button"
                        />
                    </EuiFlexItem>
                </EuiFlexGroup>
            </WfoContentHeader>

            {backLink}
            <EuiSpacer size="m" />
            <ShopOverviewLogo
                logoUrl={data.logoUrl ?? undefined}
                shopName={data.shopName}
            />
            <EuiSpacer size="m" />

            <EuiFlexGroup gutterSize="xl" alignItems="flexStart" wrap>
                <EuiFlexItem grow={2} style={{ minWidth: 280 }}>
                    <ShopOverviewDetails overview={data} />
                </EuiFlexItem>
                <EuiFlexItem grow={3} style={{ minWidth: 320 }}>
                    <ShopOverviewTexts languages={data.languages} />
                </EuiFlexItem>
                <EuiFlexItem grow={2} style={{ minWidth: 260 }}>
                    <ShopOverviewStats stats={data.stats} />
                </EuiFlexItem>
            </EuiFlexGroup>
        </>
    );
};
