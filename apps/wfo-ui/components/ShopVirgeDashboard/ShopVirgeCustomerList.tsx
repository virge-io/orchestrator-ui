import React, { FC, ReactNode, useState } from 'react';

import {
    EuiBadge,
    EuiFieldSearch,
    EuiFlexGroup,
    EuiFlexItem,
    EuiListGroup,
    EuiListGroupItem,
    EuiPanel,
    EuiSpacer,
    EuiText,
    EuiTitle,
} from '@elastic/eui';

import {
    buildCustomerTree,
    customerIdsOfMsp,
    isTreeEmpty,
} from './customerTree';
import { ShopCount, countShops } from './filterShops';
import {
    ShopVirgeCustomer,
    ShopVirgeMsp,
    ShopVirgeShop,
    TreeSelection,
} from './types';

// "2 / 3": shops that are production and active, out of all shops.
const ShopCountPill: FC<{ count: ShopCount }> = ({ count }) => (
    <EuiBadge
        color="hollow"
        title={`${count.live} of ${count.total} shops are production and active (terminated shops are not counted)`}
    >
        {count.live} / {count.total}
    </EuiBadge>
);

const RowLabel: FC<{
    title: ReactNode;
    subtitle?: string;
    count: ShopCount;
}> = ({ title, subtitle, count }) => (
    <EuiFlexGroup
        gutterSize="s"
        justifyContent="spaceBetween"
        alignItems="center"
        responsive={false}
    >
        <EuiFlexItem>
            <div>{title}</div>
            {subtitle && (
                <EuiText size="xs" color="subdued">
                    {subtitle}
                </EuiText>
            )}
        </EuiFlexItem>
        {/* The pill must never be squeezed by a long name or subtitle. */}
        <EuiFlexItem grow={false} css={{ flexShrink: 0 }}>
            <ShopCountPill count={count} />
        </EuiFlexItem>
    </EuiFlexGroup>
);

type ShopVirgeCustomerListProps = {
    msps: ShopVirgeMsp[];
    customers: ShopVirgeCustomer[];
    shops: ShopVirgeShop[];
    selection: TreeSelection;
    onSelect: (selection: TreeSelection) => void;
    /** Defaults to "ShopVirge customers"; a partner sees "‹partner› customers". */
    title?: string;
};

/**
 * The customer panel as a tree: managed service partners with their customers below them,
 * then the customers that fall under no partner. Selecting a partner selects all its shops.
 * Without partners (as seen by a partner itself) the tree is just a flat list of customers.
 */
export const ShopVirgeCustomerList: FC<ShopVirgeCustomerListProps> = ({
    msps,
    customers,
    shops,
    selection,
    onSelect,
    title = 'ShopVirge customers',
}) => {
    const [query, setQuery] = useState('');
    const searchLabel =
        msps.length > 0 ? 'Search partners and customers' : 'Search customers';
    const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());

    const searching = query.trim() !== '';
    const tree = buildCustomerTree(msps, customers, query);

    const toggle = (mspId: string) =>
        setCollapsed((current) => {
            const next = new Set(current);
            if (!next.delete(mspId)) {
                next.add(mspId);
            }
            return next;
        });

    const customerItem = (customer: ShopVirgeCustomer, indent: boolean) => (
        <EuiListGroupItem
            key={customer.customerBlockId}
            data-testid={`shopvirge-customer-${customer.customerBlockId}`}
            css={indent ? { marginLeft: 24 } : undefined}
            label={
                <RowLabel
                    title={customer.companyName}
                    subtitle={customer.billingContactName}
                    count={countShops(shops, customer.customerBlockId)}
                />
            }
            isActive={
                selection.type === 'customer' &&
                selection.customerBlockId === customer.customerBlockId
            }
            onClick={() =>
                onSelect({
                    type: 'customer',
                    customerBlockId: customer.customerBlockId,
                })
            }
        />
    );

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
                        <h2 data-testid="shopvirge-customer-title">{title}</h2>
                    </EuiTitle>
                </EuiFlexItem>
                {/*
                  "New customer" is disabled on purpose: there is no create-customer flow yet.
                  A customer is only a Customer product block owned by each Shop subscription
                  (standalone Customer product: see shop-poc#397). Once the flow exists, add
                  `EuiButton` to the @elastic/eui imports, wire onClick and enable this item.

                  <EuiFlexItem grow={false}>
                      <EuiButton
                          size="s"
                          fill
                          iconType="plusCircle"
                          data-testid="shopvirge-new-customer"
                          onClick={() => undefined}
                      >
                          New customer
                      </EuiButton>
                  </EuiFlexItem>
                */}
            </EuiFlexGroup>
            <EuiSpacer size="m" />
            <EuiFieldSearch
                fullWidth
                incremental
                placeholder={searchLabel}
                aria-label={searchLabel}
                data-testid="shopvirge-customer-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
            />
            <EuiSpacer size="s" />
            <EuiListGroup maxWidth={false} wrapText>
                <EuiListGroupItem
                    data-testid="shopvirge-customer-all"
                    label={
                        <RowLabel
                            title="All customers"
                            count={countShops(shops)}
                        />
                    }
                    isActive={selection.type === 'all'}
                    onClick={() => onSelect({ type: 'all' })}
                />
                {tree.msps.flatMap(({ msp, customers: mspCustomers }) => {
                    // A search shows the matches, so it ignores what was collapsed.
                    const expanded = searching || !collapsed.has(msp.mspId);
                    const hasCustomers = mspCustomers.length > 0;

                    return [
                        <EuiListGroupItem
                            key={msp.mspId}
                            data-testid={`shopvirge-msp-${msp.mspId}`}
                            label={
                                <RowLabel
                                    title={<strong>{msp.companyName}</strong>}
                                    subtitle={
                                        hasCustomers
                                            ? 'Managed service partner'
                                            : 'Partner, no customers'
                                    }
                                    count={countShops(
                                        shops,
                                        customerIdsOfMsp(customers, msp.mspId),
                                    )}
                                />
                            }
                            isActive={
                                selection.type === 'msp' &&
                                selection.mspId === msp.mspId
                            }
                            onClick={() =>
                                onSelect({ type: 'msp', mspId: msp.mspId })
                            }
                            extraAction={
                                hasCustomers
                                    ? {
                                          iconType: expanded
                                              ? 'chevronSingleDown'
                                              : 'chevronSingleRight',
                                          alwaysShow: true,
                                          'aria-label': `${expanded ? 'Collapse' : 'Expand'} ${msp.companyName}`,
                                          'aria-expanded': expanded,
                                          onClick: () => toggle(msp.mspId),
                                      }
                                    : undefined
                            }
                        />,
                        ...(expanded
                            ? mspCustomers.map((customer) =>
                                  customerItem(customer, true),
                              )
                            : []),
                    ];
                })}
                {tree.directCustomers.map((customer) =>
                    customerItem(customer, false),
                )}
            </EuiListGroup>
            {isTreeEmpty(tree) && (
                <EuiText
                    size="s"
                    color="subdued"
                    data-testid="shopvirge-customer-empty"
                >
                    <p>
                        No {msps.length > 0 ? 'partners or ' : ''}customers
                        match &ldquo;{query.trim()}&rdquo;.
                    </p>
                </EuiText>
            )}
        </EuiPanel>
    );
};
