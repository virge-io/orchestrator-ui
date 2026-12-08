import React, { FC, useState } from 'react';

import {
    EuiButton,
    EuiButtonIcon,
    EuiContextMenuItem,
    EuiContextMenuPanel,
    EuiPopover,
    useEuiTheme,
} from '@elastic/eui';
import {
    ToastTypes,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { actionsFor } from './shopActions';
import { ShopVirgeShop } from './types';

/** What the menu needs of a shop; the overview page has no full `ShopVirgeShop`. */
export type ShopActionsTarget = Pick<ShopVirgeShop, 'status'> & {
    shop: Pick<ShopVirgeShop['shop'], 'shopName' | 'shopId'>;
};

export const ShopVirgeShopActions: FC<{
    shop: ShopActionsTarget;
    /** Admins may start every shop workflow, partners only some of them. */
    admin: boolean;
    /** A "..." icon in a table row, or a labelled "Actions" button in a page header. */
    display?: 'icon' | 'button';
}> = ({ shop, admin, display = 'icon' }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { showToastMessage } = useShowToastMessage();
    const { euiTheme } = useEuiTheme();

    const actions = actionsFor(shop, admin);

    return (
        <EuiPopover
            button={
                display === 'button' ? (
                    <EuiButton
                        iconType="chevronSingleDown"
                        iconSide="right"
                        onClick={() => setIsOpen((open) => !open)}
                        data-testid={`shopvirge-actions-${shop.shop.shopId}`}
                    >
                        Actions
                    </EuiButton>
                ) : (
                    <EuiButtonIcon
                        aria-label={`Actions for ${shop.shop.shopName}`}
                        iconType="ellipsis"
                        onClick={() => setIsOpen((open) => !open)}
                        data-testid={`shopvirge-actions-${shop.shop.shopId}`}
                    />
                )
            }
            isOpen={isOpen}
            closePopover={() => setIsOpen(false)}
            panelPaddingSize="none"
            anchorPosition="downRight"
        >
            <EuiContextMenuPanel
                items={actions.map((action) => (
                    <EuiContextMenuItem
                        key={action.workflow}
                        icon={action.icon}
                        css={
                            action.danger
                                ? { color: euiTheme.colors.danger }
                                : undefined
                        }
                        onClick={() => {
                            setIsOpen(false);
                            showToastMessage(
                                ToastTypes.SUCCESS,
                                `${action.workflow} for ${shop.shop.shopName} is not wired yet.`,
                                action.label,
                            );
                        }}
                    >
                        {action.label}
                    </EuiContextMenuItem>
                ))}
            />
        </EuiPopover>
    );
};
