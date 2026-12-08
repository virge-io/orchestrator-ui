import React, { FC, useState } from 'react';

import {
    EuiFieldSearch,
    EuiFilterButton,
    EuiFilterGroup,
    EuiFlexGroup,
    EuiFlexItem,
    EuiPopover,
    EuiSelectable,
    EuiSelectableOption,
} from '@elastic/eui';

import {
    SHOP_LIFECYCLES,
    SHOP_MODES,
    SHOP_TYPES,
    SYNC_STATES,
    ShopFilters,
} from './types';

type FilterPopoverProps<T extends string> = {
    label: string;
    options: readonly T[];
    selected: T[];
    onChange: (selected: T[]) => void;
};

const FilterPopover = <T extends string>({
    label,
    options,
    selected,
    onChange,
}: FilterPopoverProps<T>) => {
    const [isOpen, setIsOpen] = useState(false);

    const selectableOptions: EuiSelectableOption[] = options.map((option) => ({
        label: option,
        key: option,
        checked: selected.includes(option) ? 'on' : undefined,
    }));

    return (
        <EuiPopover
            button={
                <EuiFilterButton
                    iconType="chevronSingleDown"
                    onClick={() => setIsOpen((open) => !open)}
                    isSelected={isOpen}
                    hasActiveFilters={selected.length > 0}
                    numActiveFilters={selected.length}
                    data-testid={`shopvirge-filter-${label.toLowerCase()}`}
                >
                    {label}
                </EuiFilterButton>
            }
            isOpen={isOpen}
            closePopover={() => setIsOpen(false)}
            panelPaddingSize="none"
        >
            <EuiSelectable
                aria-label={`Filter on ${label.toLowerCase()}`}
                options={selectableOptions}
                onChange={(updated) =>
                    onChange(
                        updated
                            .filter((option) => option.checked === 'on')
                            .map((option) => option.label as T),
                    )
                }
            >
                {(list) => <div style={{ width: 220 }}>{list}</div>}
            </EuiSelectable>
        </EuiPopover>
    );
};

type ShopVirgeShopFiltersProps = {
    filters: ShopFilters;
    onChange: (filters: ShopFilters) => void;
};

export const ShopVirgeShopFilters: FC<ShopVirgeShopFiltersProps> = ({
    filters,
    onChange,
}) => (
    <EuiFlexGroup gutterSize="s" alignItems="center" wrap>
        <EuiFlexItem grow style={{ minWidth: 220 }}>
            <EuiFieldSearch
                fullWidth
                incremental
                placeholder="Search shop, domain, company or contact"
                aria-label="Search shops by name, description, domain, company or contact"
                data-testid="shopvirge-shop-search"
                value={filters.query ?? ''}
                onChange={(event) =>
                    onChange({ ...filters, query: event.target.value })
                }
            />
        </EuiFlexItem>
        <EuiFlexItem grow={false}>
            <EuiFilterGroup>
                <FilterPopover
                    label="Status"
                    options={SHOP_LIFECYCLES}
                    selected={filters.statuses}
                    onChange={(statuses) => onChange({ ...filters, statuses })}
                />
                <FilterPopover
                    label="Sync"
                    options={SYNC_STATES}
                    selected={filters.syncStates ?? []}
                    onChange={(syncStates) =>
                        onChange({ ...filters, syncStates })
                    }
                />
                <FilterPopover
                    label="Type"
                    options={SHOP_TYPES}
                    selected={filters.shopTypes}
                    onChange={(shopTypes) =>
                        onChange({ ...filters, shopTypes })
                    }
                />
                <FilterPopover
                    label="Mode"
                    options={SHOP_MODES}
                    selected={filters.shopModes}
                    onChange={(shopModes) =>
                        onChange({ ...filters, shopModes })
                    }
                />
            </EuiFilterGroup>
        </EuiFlexItem>
    </EuiFlexGroup>
);
