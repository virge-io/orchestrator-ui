import React, { FC } from 'react';

import {
    EuiBadge,
    EuiBasicTableColumn,
    EuiButton,
    EuiFlexGroup,
    EuiFlexItem,
    EuiInMemoryTable,
    EuiLink,
    EuiPanel,
    EuiSpacer,
    EuiText,
    EuiTitle,
} from '@elastic/eui';
import {
    SubscriptionStatus,
    ToastTypes,
    WfoSubscriptionStatusBadge,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ShopVirgeInsyncIcon } from './ShopVirgeInsyncIcon';
import { ShopVirgeShopActions } from './ShopVirgeShopActions';
import { ShopVirgeShopFilters } from './ShopVirgeShopFilters';
import { domainSortKey, shopNameSortKey, statusSortKey } from './shopSortKeys';
import {
    ShopFilters,
    ShopVirgeCustomer,
    ShopVirgeMsp,
    ShopVirgeShop,
} from './types';

type ShopVirgeShopsTableProps = {
    shops: ShopVirgeShop[];
    msps: ShopVirgeMsp[];
    customers: ShopVirgeCustomer[];
    selectedCustomer: ShopVirgeCustomer | null;
    selectedMsp: ShopVirgeMsp | null;
    filters: ShopFilters;
    onFiltersChange: (filters: ShopFilters) => void;
};

export const ShopVirgeShopsTable: FC<ShopVirgeShopsTableProps> = ({
    shops,
    msps,
    customers,
    selectedCustomer,
    selectedMsp,
    filters,
    onFiltersChange,
}) => {
    const { showToastMessage } = useShowToastMessage();

    // Stub: the backend workflow is create_shop (formatics/workflows/shop/create_shop.py).
    const newShopTarget = selectedCustomer ?? selectedMsp;
    const onNewShop = () =>
        showToastMessage(
            ToastTypes.SUCCESS,
            `create_shop${newShopTarget ? ` for ${newShopTarget.companyName}` : ''} is not wired yet (stub data).`,
            'New shop',
        );

    const companyName = (customerBlockId: string) =>
        customers.find((c) => c.customerBlockId === customerBlockId)
            ?.companyName ?? '-';

    // "-" for a direct customer, which falls under no partner.
    const mspName = (customerBlockId: string) => {
        const mspId = customers.find(
            (c) => c.customerBlockId === customerBlockId,
        )?.mspId;
        return msps.find((m) => m.mspId === mspId)?.companyName ?? '-';
    };

    const columns: EuiBasicTableColumn<ShopVirgeShop>[] = [
        {
            name: 'Shop',
            sortable: shopNameSortKey,
            render: ({ shop }: ShopVirgeShop) => (
                <div>
                    <strong>{shop.shopName}</strong>
                    <EuiText size="xs" color="subdued">
                        {shop.shopDescription}
                    </EuiText>
                </div>
            ),
        },
        // The customer is implied once a customer is selected.
        ...(selectedCustomer
            ? []
            : [
                  {
                      name: 'Customer',
                      sortable: ({ customerBlockId }: ShopVirgeShop) =>
                          companyName(customerBlockId).toLowerCase(),
                      render: ({ customerBlockId }: ShopVirgeShop) =>
                          companyName(customerBlockId),
                  },
              ]),
        // The partner is only informative when shops of several partners are listed; a partner
        // itself gets no partners passed in, so there is nothing to show.
        ...(selectedCustomer || selectedMsp || msps.length === 0
            ? []
            : [
                  {
                      name: 'Partner',
                      sortable: ({ customerBlockId }: ShopVirgeShop) =>
                          mspName(customerBlockId).toLowerCase(),
                      render: ({ customerBlockId }: ShopVirgeShop) =>
                          mspName(customerBlockId),
                  },
              ]),
        {
            name: 'Mode',
            sortable: ({ shop }: ShopVirgeShop) => shop.shopMode,
            render: ({ shop }: ShopVirgeShop) => (
                <EuiBadge
                    color={
                        shop.shopMode === 'production' ? 'primary' : 'hollow'
                    }
                >
                    {shop.shopMode}
                </EuiBadge>
            ),
        },
        {
            name: 'Status',
            // Wide enough for the in-sync icon plus the "provisioning" badge.
            width: '150px',
            sortable: statusSortKey,
            render: ({ status, insync, shop }: ShopVirgeShop) => (
                <EuiFlexGroup
                    gutterSize="s"
                    alignItems="center"
                    responsive={false}
                    wrap={false}
                >
                    <EuiFlexItem grow={false}>
                        <ShopVirgeInsyncIcon
                            insync={insync}
                            shopId={shop.shopId}
                        />
                    </EuiFlexItem>
                    <EuiFlexItem grow={false}>
                        {/* ShopLifecycle values equal the library's SubscriptionStatus values. */}
                        <WfoSubscriptionStatusBadge
                            status={status as SubscriptionStatus}
                        />
                    </EuiFlexItem>
                </EuiFlexGroup>
            ),
        },
        {
            name: 'Domain',
            width: '22%',
            sortable: domainSortKey,
            render: ({ shop }: ShopVirgeShop) => (
                <EuiLink
                    href={shop.vercel.externalUrl}
                    target="_blank"
                    external
                    title={shop.vercel.externalUrl}
                    css={{
                        display: 'inline-block',
                        maxWidth: '100%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        verticalAlign: 'bottom',
                    }}
                >
                    {shop.vercel.externalUrl.replace('https://', '')}
                </EuiLink>
            ),
        },
        {
            name: 'Actions',
            align: 'right',
            width: '80px',
            render: (shop: ShopVirgeShop) => (
                <ShopVirgeShopActions shop={shop} />
            ),
        },
    ];

    return (
        <EuiPanel hasBorder paddingSize="m">
            <EuiFlexGroup
                alignItems="center"
                justifyContent="spaceBetween"
                gutterSize="s"
                responsive={false}
            >
                <EuiFlexItem>
                    <EuiTitle size="s">
                        <h2 data-testid="shopvirge-shops-title">
                            {newShopTarget
                                ? `${newShopTarget.companyName} shops`
                                : 'All shops'}
                        </h2>
                    </EuiTitle>
                </EuiFlexItem>
                <EuiFlexItem grow={false}>
                    <EuiButton
                        size="s"
                        fill
                        iconType="plusCircle"
                        data-testid="shopvirge-new-shop"
                        onClick={onNewShop}
                    >
                        New shop
                    </EuiButton>
                </EuiFlexItem>
            </EuiFlexGroup>
            <EuiSpacer size="m" />
            <ShopVirgeShopFilters
                filters={filters}
                onChange={onFiltersChange}
            />
            <EuiSpacer size="m" />
            <EuiInMemoryTable
                tableCaption="ShopVirge shops"
                items={shops}
                columns={columns}
                sorting
                rowHeader="shopName"
                noItemsMessage={
                    selectedCustomer
                        ? 'No shops match for this customer.'
                        : selectedMsp
                          ? 'No shops match for this partner.'
                          : 'No shops match the filters.'
                }
            />
        </EuiPanel>
    );
};
