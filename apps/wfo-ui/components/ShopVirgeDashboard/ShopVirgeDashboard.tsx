import React, { FC, useMemo, useState } from 'react';

import { StringParam, useQueryParam } from 'use-query-params';

import {
    EuiButton,
    EuiCallOut,
    EuiEmptyPrompt,
    EuiFlexGroup,
    EuiFlexItem,
    EuiLoadingSpinner,
} from '@elastic/eui';
import { WfoContentHeader } from '@orchestrator-ui/orchestrator-ui-components';

import { ShopVirgeCustomerList } from './ShopVirgeCustomerList';
import { ShopVirgePartnerList } from './ShopVirgePartnerList';
import { ShopVirgeShopsTable } from './ShopVirgeShopsTable';
import { customerKey, filterShops } from './filterShops';
import { useGetShopVirgeDashboardQuery } from './shopVirgeApi';
import {
    ALL_SHOPS,
    EMPTY_FILTERS,
    PartnerSelection,
    ShopFilters,
    ShopVirgeMsp,
    ShopVirgeShop,
} from './types';
import { useShopVirgeViewer } from './useShopVirgeViewer';

const NO_MSPS: ShopVirgeMsp[] = [];
const NO_SHOPS: ShopVirgeShop[] = [];

export const ShopVirgeDashboard: FC = () => {
    const { data, isLoading, error, refetch } = useGetShopVirgeDashboardQuery();
    const msps = data?.msps ?? NO_MSPS;
    const shops = data?.shops ?? NO_SHOPS;

    const viewer = useShopVirgeViewer(msps);
    const admin = viewer.kind === 'admin';

    // The selection lives in the URL: ?msp=<id> or ?view=direct for an admin (partner panel),
    // ?customer=<key> for a partner login (customer panel).
    const [mspParam, setMspParam] = useQueryParam('msp', StringParam);
    const [viewParam, setViewParam] = useQueryParam('view', StringParam);
    const [customerParam, setCustomerParam] = useQueryParam(
        'customer',
        StringParam,
    );
    const [filters, setFilters] = useState<ShopFilters>(EMPTY_FILTERS);

    // An id in the URL that is not (or no longer) in the data falls back to all shops.
    const selectedMsp = admin
        ? (msps.find((m) => m.mspId === mspParam) ?? null)
        : null;
    const selectedMspId = selectedMsp?.mspId;
    const selectedCustomerKey = !admin
        ? shops.map(customerKey).find((key) => key === customerParam)
        : undefined;
    const selection = useMemo<PartnerSelection>(
        () =>
            selectedMspId
                ? { type: 'msp', mspId: selectedMspId }
                : selectedCustomerKey
                  ? { type: 'customer', customerKey: selectedCustomerKey }
                  : admin && viewParam === 'direct'
                    ? { type: 'direct' }
                    : ALL_SHOPS,
        [selectedMspId, selectedCustomerKey, admin, viewParam],
    );

    const onSelect = (next: PartnerSelection) => {
        setMspParam(next.type === 'msp' ? next.mspId : null);
        setViewParam(next.type === 'direct' ? 'direct' : null);
        setCustomerParam(next.type === 'customer' ? next.customerKey : null);
    };

    const visibleShops = useMemo(
        () => filterShops(shops, filters, selection),
        [shops, filters, selection],
    );

    // The partner the shops are for: the selected one, or the partner itself for a partner login.
    const partner = viewer.kind === 'msp' ? viewer.msp : selectedMsp;
    const selectedCustomer =
        selection.type === 'customer'
            ? shops.find((shop) => customerKey(shop) === selection.customerKey)
            : undefined;
    const title = selectedCustomer
        ? `${selectedCustomer.shop.customer.companyName} shops`
        : partner
          ? `${partner.companyName} shops`
          : selection.type === 'direct'
            ? 'Direct shops'
            : 'All shops';

    const body = () => {
        if (isLoading) {
            return (
                <EuiEmptyPrompt
                    data-testid="shopvirge-loading"
                    icon={<EuiLoadingSpinner size="xl" />}
                    title={<h2>Loading shops</h2>}
                />
            );
        }
        if (error || !data) {
            return (
                <EuiEmptyPrompt
                    data-testid="shopvirge-error"
                    iconType="warning"
                    color="danger"
                    title={<h2>The shops could not be loaded</h2>}
                    body={
                        <p>
                            {admin
                                ? 'The WFO backend did not return the shops.'
                                : 'The WFO backend did not return your shops. If this keeps happening, ask a Virge admin to check that your login is linked to a partner.'}
                        </p>
                    }
                    actions={
                        <EuiButton color="danger" onClick={() => refetch()}>
                            Try again
                        </EuiButton>
                    }
                />
            );
        }
        if (!admin && !partner) {
            return (
                <EuiEmptyPrompt
                    data-testid="shopvirge-no-partner"
                    iconType="user"
                    title={<h2>No partner linked to this account</h2>}
                    body={
                        <p>
                            This login is not linked to a managed service
                            partner, so there are no shops to show. Ask a Virge
                            admin to link your account.
                        </p>
                    }
                />
            );
        }
        return (
            <>
                {data.truncated && (
                    <EuiCallOut
                        data-testid="shopvirge-truncated"
                        color="warning"
                        iconType="warning"
                        title="Not all shops are shown"
                        css={{ marginBottom: 16 }}
                    >
                        <p>
                            There are more shops than this page loads at once.
                            The partner counts and the list are incomplete.
                        </p>
                    </EuiCallOut>
                )}
                <EuiFlexGroup alignItems="flexStart" gutterSize="l">
                    <EuiFlexItem grow={1} style={{ minWidth: 260 }}>
                        {admin ? (
                            <ShopVirgePartnerList
                                msps={msps}
                                shops={shops}
                                selection={selection}
                                onSelect={onSelect}
                            />
                        ) : (
                            <ShopVirgeCustomerList
                                shops={shops}
                                selection={selection}
                                onSelect={onSelect}
                            />
                        )}
                    </EuiFlexItem>
                    <EuiFlexItem grow={3} style={{ minWidth: 0 }}>
                        <ShopVirgeShopsTable
                            shops={visibleShops}
                            msps={msps}
                            selection={selection}
                            title={title}
                            admin={admin}
                            filters={filters}
                            onFiltersChange={setFilters}
                        />
                    </EuiFlexItem>
                </EuiFlexGroup>
            </>
        );
    };

    return (
        <>
            <WfoContentHeader title="ShopVirge overview" />
            {body()}
        </>
    );
};
