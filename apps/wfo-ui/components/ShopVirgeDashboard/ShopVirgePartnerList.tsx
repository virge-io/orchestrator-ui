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

import { ShopCount, countShops } from './filterShops';
import {
    DIRECT_LABEL,
    buildPartnerList,
    isPartnerListEmpty,
} from './partnerList';
import { PartnerSelection, ShopVirgeMsp, ShopVirgeShop } from './types';

// "2 / 3": shops that are production and active, out of all shops.
const ShopCountPill: FC<{ count: ShopCount }> = ({ count }) => (
    <EuiBadge
        color="hollow"
        title={`${count.live} of ${count.total} shops are production and active (terminated shops are not counted)`}
    >
        {count.live} / {count.total}
    </EuiBadge>
);

export const RowLabel: FC<{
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

type ShopVirgePartnerListProps = {
    msps: ShopVirgeMsp[];
    shops: ShopVirgeShop[];
    selection: PartnerSelection;
    onSelect: (selection: PartnerSelection) => void;
};

/**
 * The partner panel (admins only): all shops, each managed service partner with the number of its
 * shops, and the shops of Formatics' own customers. The customers themselves are not listed:
 * there is no customer registry, every shop has its own Customer block (shop-poc#397).
 */
export const ShopVirgePartnerList: FC<ShopVirgePartnerListProps> = ({
    msps,
    shops,
    selection,
    onSelect,
}) => {
    const [query, setQuery] = useState('');
    const list = buildPartnerList(msps, shops, query);

    return (
        <EuiPanel hasBorder paddingSize="m">
            <EuiTitle size="s">
                <h2 data-testid="shopvirge-partner-title">Partners</h2>
            </EuiTitle>
            <EuiSpacer size="m" />
            <EuiFieldSearch
                fullWidth
                incremental
                placeholder="Search partners"
                aria-label="Search partners"
                data-testid="shopvirge-partner-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
            />
            <EuiSpacer size="s" />
            <EuiListGroup maxWidth={false} wrapText>
                <EuiListGroupItem
                    data-testid="shopvirge-partner-all"
                    label={
                        <RowLabel title="All shops" count={countShops(shops)} />
                    }
                    isActive={selection.type === 'all'}
                    onClick={() => onSelect({ type: 'all' })}
                />
                {list.partners.map(({ msp, count }) => (
                    <EuiListGroupItem
                        key={msp.mspId}
                        data-testid={`shopvirge-partner-${msp.mspId}`}
                        label={
                            <RowLabel
                                title={<strong>{msp.companyName}</strong>}
                                subtitle={
                                    msp.mspMode === 'trial'
                                        ? 'Managed service partner (trial)'
                                        : 'Managed service partner'
                                }
                                count={count}
                            />
                        }
                        isActive={
                            selection.type === 'msp' &&
                            selection.mspId === msp.mspId
                        }
                        onClick={() =>
                            onSelect({ type: 'msp', mspId: msp.mspId })
                        }
                    />
                ))}
                {list.direct && (
                    <EuiListGroupItem
                        data-testid="shopvirge-partner-direct"
                        label={
                            <RowLabel
                                title={DIRECT_LABEL}
                                subtitle="Shops linked to no partner"
                                count={list.direct.count}
                            />
                        }
                        isActive={selection.type === 'direct'}
                        onClick={() => onSelect({ type: 'direct' })}
                    />
                )}
            </EuiListGroup>
            {isPartnerListEmpty(list) && (
                <EuiText
                    size="s"
                    color="subdued"
                    data-testid="shopvirge-partner-empty"
                >
                    <p>No partners match &ldquo;{query.trim()}&rdquo;.</p>
                </EuiText>
            )}
        </EuiPanel>
    );
};
