import React, { FC, useState } from 'react';

import { useRouter } from 'next/router';

import {
    EuiBadge,
    EuiBasicTableColumn,
    EuiButton,
    EuiContextMenuItem,
    EuiContextMenuPanel,
    EuiFlexGroup,
    EuiFlexItem,
    EuiInMemoryTable,
    EuiLink,
    EuiPanel,
    EuiPopover,
    EuiSpacer,
    EuiText,
    EuiTitle,
} from '@elastic/eui';
import {
    SubscriptionStatus,
    WfoSubscriptionStatusBadge,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useRouterLink } from '../ShopVirgeShopOverview/useRouterLink';
import { ShopVirgeInsyncIcon } from './ShopVirgeInsyncIcon';
import { ShopVirgeShopActions } from './ShopVirgeShopActions';
import { ShopVirgeShopFilters } from './ShopVirgeShopFilters';
import { displayDomain } from './filterShops';
import { createShopPath } from './shopProducts';
import {
    customerSortKey,
    domainSortKey,
    shopNameSortKey,
    statusSortKey,
} from './shopSortKeys';
import { useGetShopVirgeShopProductsQuery } from './shopVirgeApi';
import {
    PartnerSelection,
    SHOP_TYPES,
    ShopFilters,
    ShopVirgeMsp,
    ShopVirgeShop,
} from './types';

type ShopVirgeShopsTableProps = {
    shops: ShopVirgeShop[];
    msps: ShopVirgeMsp[];
    selection: PartnerSelection;
    title: string;
    admin: boolean;
    filters: ShopFilters;
    onFiltersChange: (filters: ShopFilters) => void;
};

export const ShopVirgeShopsTable: FC<ShopVirgeShopsTableProps> = ({
    shops,
    msps,
    selection,
    title,
    admin,
    filters,
    onFiltersChange,
}) => {
    const router = useRouter();
    const routerLink = useRouterLink();
    const [newShopOpen, setNewShopOpen] = useState(false);
    const { data: shopProducts } = useGetShopVirgeShopProductsQuery();

    // create_shop (formatics/workflows/shop/create_shop.py) needs the product of the shop type. For
    // a partner login the form pins the partner itself; an admin picks the partner in the form.
    const startCreateShop = (productId: string) => {
        setNewShopOpen(false);
        router.push(createShopPath(productId));
    };

    // "-" for a direct shop, which falls under no partner.
    const partnerName = ({ mspId }: ShopVirgeShop) =>
        msps.find((m) => m.mspId === mspId)?.companyName ?? '-';

    const columns: EuiBasicTableColumn<ShopVirgeShop>[] = [
        {
            name: 'Shop',
            sortable: shopNameSortKey,
            render: ({ shop, subscriptionId }: ShopVirgeShop) => (
                <div>
                    <EuiLink
                        {...routerLink(`/shopvirge/${subscriptionId}`)}
                        data-testid={`shopvirge-shop-link-${shop.shopId}`}
                    >
                        <strong>{shop.shopName}</strong>
                    </EuiLink>
                    <EuiText
                        size="xs"
                        color="subdued"
                        title={shop.shopDescription}
                        css={{
                            display: '-webkit-box',
                            WebkitBoxOrient: 'vertical',
                            WebkitLineClamp: 3,
                            overflow: 'hidden',
                        }}
                    >
                        {shop.shopDescription}
                    </EuiText>
                </div>
            ),
        },
        {
            // The company of the shop's own Customer block: there is no customer registry.
            name: 'Customer',
            sortable: customerSortKey,
            render: ({ shop }: ShopVirgeShop) =>
                shop.customer.companyName || '-',
        },
        // The partner is only informative when shops of several partners are listed.
        ...(admin && selection.type === 'all'
            ? [
                  {
                      name: 'Partner',
                      sortable: (shop: ShopVirgeShop) =>
                          partnerName(shop).toLowerCase(),
                      render: partnerName,
                  },
              ]
            : []),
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
            render: ({ shop }: ShopVirgeShop) =>
                // A shop that is not set up yet has no domain.
                shop.vercel.externalUrl ? (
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
                        {displayDomain(shop.vercel.externalUrl)}
                    </EuiLink>
                ) : (
                    '-'
                ),
        },
        {
            name: 'Actions',
            align: 'right',
            width: '80px',
            render: (shop: ShopVirgeShop) => (
                <ShopVirgeShopActions shop={shop} admin={admin} />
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
                        <h2 data-testid="shopvirge-shops-title">{title}</h2>
                    </EuiTitle>
                </EuiFlexItem>
                <EuiFlexItem grow={false}>
                    <EuiPopover
                        isOpen={newShopOpen}
                        closePopover={() => setNewShopOpen(false)}
                        panelPaddingSize="none"
                        anchorPosition="downRight"
                        button={
                            <EuiButton
                                size="s"
                                fill
                                iconType="plusCircle"
                                data-testid="shopvirge-new-shop"
                                isLoading={!shopProducts}
                                onClick={() => setNewShopOpen((open) => !open)}
                            >
                                New shop
                            </EuiButton>
                        }
                    >
                        <EuiContextMenuPanel
                            items={SHOP_TYPES.map((shopType) => {
                                const productId = shopProducts?.[shopType];
                                return (
                                    <EuiContextMenuItem
                                        key={shopType}
                                        disabled={!productId}
                                        toolTipContent={
                                            productId
                                                ? undefined
                                                : 'This shop type is not available'
                                        }
                                        data-testid={`shopvirge-new-shop-${shopType === 'Multilingual' ? 'multilingual' : 'one-language'}`}
                                        onClick={() =>
                                            productId &&
                                            startCreateShop(productId)
                                        }
                                    >
                                        {shopType}
                                    </EuiContextMenuItem>
                                );
                            })}
                        />
                    </EuiPopover>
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
                    selection.type === 'msp' || selection.type === 'customer'
                        ? 'No shops match for this partner.'
                        : selection.type === 'direct'
                          ? 'No direct shops match.'
                          : 'No shops match the filters.'
                }
            />
        </EuiPanel>
    );
};
