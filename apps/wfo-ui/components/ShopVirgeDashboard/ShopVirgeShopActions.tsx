import React, { FC, useState } from 'react';

import {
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

import { ShopVirgeShop } from './types';

type ShopAction = {
    workflow: string;
    label: string;
    icon: string;
    danger?: boolean;
};

// Each action maps to a backend workflow (formatics/workflows/shop).
const SHOP_ACTIONS: ShopAction[] = [
    { workflow: 'modify_shop', label: 'Modify shop', icon: 'pencil' },
    {
        workflow: 'modify_shop_frontend',
        label: 'Modify frontend',
        icon: 'link',
    },
    {
        workflow: 'validate_shop',
        label: 'Validate shop',
        icon: 'checkCircle',
    },
    {
        workflow: 'terminate_shop',
        label: 'Terminate shop',
        icon: 'trash',
        danger: true,
    },
];

export const ShopVirgeShopActions: FC<{ shop: ShopVirgeShop }> = ({ shop }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { showToastMessage } = useShowToastMessage();
    const { euiTheme } = useEuiTheme();

    const actions = SHOP_ACTIONS.filter(
        (action) =>
            !(
                action.workflow === 'terminate_shop' &&
                shop.status === 'terminated'
            ),
    );

    return (
        <EuiPopover
            button={
                <EuiButtonIcon
                    aria-label={`Actions for ${shop.shop.shopName}`}
                    iconType="ellipsis"
                    onClick={() => setIsOpen((open) => !open)}
                    data-testid={`shopvirge-actions-${shop.shop.shopId}`}
                />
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
                                `${action.workflow} for ${shop.shop.shopName} is not wired yet (stub data).`,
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
