import React, { FC, useMemo, useState } from 'react';

import { StringParam, useQueryParam } from 'use-query-params';

import {
    EuiCallOut,
    EuiEmptyPrompt,
    EuiFlexGroup,
    EuiFlexItem,
    EuiSelect,
} from '@elastic/eui';
import { WfoContentHeader } from '@orchestrator-ui/orchestrator-ui-components';

import { ShopVirgeCustomerList } from './ShopVirgeCustomerList';
import { ShopVirgeShopsTable } from './ShopVirgeShopsTable';
import { customerIdsOfMsp } from './customerTree';
import { filterShops } from './filterShops';
import { STUB_CUSTOMERS, STUB_MSPS, STUB_SHOPS } from './stubData';
import { EMPTY_FILTERS, ShopFilters, TreeSelection } from './types';
import { useShopVirgeViewer } from './useShopVirgeViewer';
import { Viewer, scopeForViewer } from './viewer';

const STUB_DATA = {
    msps: STUB_MSPS,
    customers: STUB_CUSTOMERS,
    shops: STUB_SHOPS,
};

export const ShopVirgeDashboard: FC = () => {
    // The selection lives in the URL: ?customer=<id> or ?msp=<id> (a customer wins).
    const [customerParam, setCustomerParam] = useQueryParam(
        'customer',
        StringParam,
    );
    const [mspParam, setMspParam] = useQueryParam('msp', StringParam);
    // STUB ONLY: lets an admin see the dashboard as a partner (?previewAs=<mspId>) without a
    // partner login. Remove together with the stub data; the backend scopes the real data.
    const [previewAsParam, setPreviewAsParam] = useQueryParam(
        'previewAs',
        StringParam,
    );
    const [filters, setFilters] = useState<ShopFilters>(EMPTY_FILTERS);

    const loginViewer = useShopVirgeViewer(STUB_MSPS);
    const previewMsp =
        loginViewer.kind === 'admin'
            ? (STUB_MSPS.find((m) => m.mspId === previewAsParam) ?? null)
            : null;
    const viewer = useMemo<Viewer>(
        () => (previewMsp ? { kind: 'msp', msp: previewMsp } : loginViewer),
        [previewMsp, loginViewer],
    );

    // Everything below only ever sees what the viewer may see.
    const { msps, customers, shops } = useMemo(
        () => scopeForViewer(viewer, STUB_DATA),
        [viewer],
    );

    const selectedCustomer =
        customers.find((c) => c.customerBlockId === customerParam) ?? null;
    const selectedMsp = selectedCustomer
        ? null
        : (msps.find((m) => m.mspId === mspParam) ?? null);

    const selection: TreeSelection = selectedCustomer
        ? {
              type: 'customer',
              customerBlockId: selectedCustomer.customerBlockId,
          }
        : selectedMsp
          ? { type: 'msp', mspId: selectedMsp.mspId }
          : { type: 'all' };

    const onSelect = (next: TreeSelection) => {
        setCustomerParam(
            next.type === 'customer' ? next.customerBlockId : null,
        );
        setMspParam(next.type === 'msp' ? next.mspId : null);
    };

    const visibleShops = useMemo(
        () =>
            filterShops(shops, {
                ...filters,
                customerBlockId: selectedCustomer?.customerBlockId,
                // All shops of an MSP: those of every customer that falls under it.
                customerBlockIds: selectedMsp
                    ? customerIdsOfMsp(customers, selectedMsp.mspId)
                    : undefined,
            }),
        [shops, customers, filters, selectedCustomer, selectedMsp],
    );

    const onPreviewChange = (mspId: string) => {
        setPreviewAsParam(mspId || null);
        // The selection of the other view may not exist in this one.
        setCustomerParam(null);
        setMspParam(null);
        setFilters(EMPTY_FILTERS);
    };

    return (
        <>
            <WfoContentHeader title="ShopVirge" />
            <EuiFlexGroup
                alignItems="center"
                gutterSize="m"
                responsive={false}
                wrap
            >
                <EuiFlexItem style={{ minWidth: 280 }}>
                    <EuiCallOut
                        size="s"
                        iconType="info"
                        title="Preview with stub data. Partners, customers and shops are not loaded from the backend yet."
                    />
                </EuiFlexItem>
                {loginViewer.kind === 'admin' && (
                    <EuiFlexItem grow={false}>
                        <EuiSelect
                            compressed
                            prepend="Preview as"
                            aria-label="Preview the dashboard as"
                            data-testid="shopvirge-preview-as"
                            value={previewMsp?.mspId ?? ''}
                            onChange={(event) =>
                                onPreviewChange(event.target.value)
                            }
                            options={[
                                { value: '', text: 'Admin (all partners)' },
                                ...STUB_MSPS.map((m) => ({
                                    value: m.mspId,
                                    text: m.companyName,
                                })),
                            ]}
                        />
                    </EuiFlexItem>
                )}
            </EuiFlexGroup>
            {viewer.kind === 'msp' && !viewer.msp ? (
                <EuiEmptyPrompt
                    data-testid="shopvirge-no-partner"
                    iconType="user"
                    title={<h2>No partner linked to this account</h2>}
                    body={
                        <p>
                            This login is not linked to a managed service
                            partner, so there are no customers or shops to show.
                            Ask a Virge admin to link your account.
                        </p>
                    }
                />
            ) : (
                <EuiFlexGroup
                    alignItems="flexStart"
                    gutterSize="l"
                    css={{ marginTop: 16 }}
                >
                    <EuiFlexItem grow={1} style={{ minWidth: 260 }}>
                        <ShopVirgeCustomerList
                            title={
                                viewer.kind === 'msp' && viewer.msp
                                    ? `${viewer.msp.companyName} customers`
                                    : undefined
                            }
                            msps={msps}
                            customers={customers}
                            shops={shops}
                            selection={selection}
                            onSelect={onSelect}
                        />
                    </EuiFlexItem>
                    <EuiFlexItem grow={3} style={{ minWidth: 0 }}>
                        <ShopVirgeShopsTable
                            shops={visibleShops}
                            msps={msps}
                            customers={customers}
                            selectedCustomer={selectedCustomer}
                            selectedMsp={selectedMsp}
                            filters={filters}
                            onFiltersChange={setFilters}
                        />
                    </EuiFlexItem>
                </EuiFlexGroup>
            )}
        </>
    );
};
