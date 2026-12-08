import { ShopVirgeShop } from './types';

export type ShopAction = {
    workflow: string;
    label: string;
    icon: string;
    danger?: boolean;
};

// Each action maps to a backend workflow (formatics/workflows/shop).
export const SHOP_ACTIONS: ShopAction[] = [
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

// A partner may start only these workflows on a shop (formatics/security/rest.py allowlist; the
// backend answers 403 for the others). Showing less here is a convenience, not the protection.
const PARTNER_SHOP_WORKFLOWS = ['modify_shop'];

/**
 * The actions in the menu of a shop. Which workflows are really startable for a subscription is
 * answered by the backend (`/api/subscriptions/workflows/{id}`); use that once the actions are wired.
 */
export const actionsFor = (
    shop: Pick<ShopVirgeShop, 'status'>,
    admin: boolean,
): ShopAction[] =>
    SHOP_ACTIONS.filter(
        (action) =>
            (admin || PARTNER_SHOP_WORKFLOWS.includes(action.workflow)) &&
            !(
                action.workflow === 'terminate_shop' &&
                shop.status === 'terminated'
            ),
    );
