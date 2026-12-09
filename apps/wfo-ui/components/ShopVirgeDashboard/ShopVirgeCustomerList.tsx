import React, { FC, useState } from 'react';

import {
    EuiFieldSearch,
    EuiListGroup,
    EuiListGroupItem,
    EuiPanel,
    EuiSpacer,
    EuiText,
    EuiTitle,
} from '@elastic/eui';

import { RowLabel } from './ShopVirgePartnerList';
import { buildCustomerList } from './customerList';
import { countShops } from './filterShops';
import { PartnerSelection, ShopVirgeShop } from './types';

type ShopVirgeCustomerListProps = {
    shops: ShopVirgeShop[];
    selection: PartnerSelection;
    onSelect: (selection: PartnerSelection) => void;
};

/**
 * The left panel of a partner login: all of its shops, and each of its customers. The admin sees
 * the partner panel instead (ShopVirgePartnerList).
 */
export const ShopVirgeCustomerList: FC<ShopVirgeCustomerListProps> = ({
    shops,
    selection,
    onSelect,
}) => {
    const [query, setQuery] = useState('');
    const customers = buildCustomerList(shops, query);

    return (
        <EuiPanel hasBorder paddingSize="m">
            <EuiTitle size="s">
                <h2 data-testid="shopvirge-customer-title">Customers</h2>
            </EuiTitle>
            <EuiSpacer size="m" />
            <EuiFieldSearch
                fullWidth
                incremental
                placeholder="Search customers"
                aria-label="Search customers"
                data-testid="shopvirge-customer-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
            />
            <EuiSpacer size="s" />
            <EuiListGroup maxWidth={false} wrapText>
                <EuiListGroupItem
                    data-testid="shopvirge-customer-all"
                    label={
                        <RowLabel title="All shops" count={countShops(shops)} />
                    }
                    isActive={selection.type === 'all'}
                    onClick={() => onSelect({ type: 'all' })}
                />
                {customers.map(
                    ({ customerKey, companyName, shopNames, count }) => (
                        <EuiListGroupItem
                            key={customerKey}
                            data-testid={`shopvirge-customer-${customerKey}`}
                            label={
                                <RowLabel
                                    title={<strong>{companyName}</strong>}
                                    subtitle={shopNames.join(', ')}
                                    count={count}
                                />
                            }
                            isActive={
                                selection.type === 'customer' &&
                                selection.customerKey === customerKey
                            }
                            onClick={() =>
                                onSelect({ type: 'customer', customerKey })
                            }
                        />
                    ),
                )}
            </EuiListGroup>
            {customers.length === 0 && (
                <EuiText
                    size="s"
                    color="subdued"
                    data-testid="shopvirge-customer-empty"
                >
                    <p>No customers match &ldquo;{query.trim()}&rdquo;.</p>
                </EuiText>
            )}
        </EuiPanel>
    );
};
