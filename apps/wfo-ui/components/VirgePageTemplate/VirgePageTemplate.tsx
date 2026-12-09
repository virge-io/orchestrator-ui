import React, { FC } from 'react';

import { useRouter } from 'next/router';

import { EuiSideNavItemType } from '@elastic/eui';
import {
    WfoMenuItemLink,
    WfoPageTemplate,
    WfoPageTemplateProps,
    usePolicy,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SHOPVIRGE_DASHBOARD_RESOURCE } from '@/policy/groupPolicy';

const PATH_SHOPVIRGE = '/shopvirge';

/**
 * WfoPageTemplate with the Virge-specific sidebar items.
 *
 * The library applies its policy filter before `overrideMenuItems`, so an item added here is
 * not filtered automatically. Each custom item has to check its own resource.
 */
export const VirgePageTemplate: FC<WfoPageTemplateProps> = (props) => {
    const router = useRouter();
    const { isAllowed } = usePolicy();

    const overrideMenuItems = (
        defaultMenuItems: EuiSideNavItemType<object>[],
    ): EuiSideNavItemType<object>[] => {
        if (!isAllowed(SHOPVIRGE_DASHBOARD_RESOURCE)) {
            return defaultMenuItems;
        }

        const isSelected = router.pathname.startsWith(PATH_SHOPVIRGE);
        const shopVirgeItem: EuiSideNavItemType<object> = {
            name: 'ShopVirge',
            id: 'shopvirge',
            isSelected,
            href: PATH_SHOPVIRGE,
            renderItem: () => (
                <WfoMenuItemLink
                    path={PATH_SHOPVIRGE}
                    translationString="shopvirge"
                    isSelected={isSelected}
                />
            ),
        };

        // Directly below "Tasks". Fall back to the end if the library renames or hides it.
        const tasksIndex = defaultMenuItems.findIndex(
            (item) => item.id === 'tasks',
        );
        if (tasksIndex === -1) {
            return [...defaultMenuItems, shopVirgeItem];
        }
        return [
            ...defaultMenuItems.slice(0, tasksIndex + 1),
            shopVirgeItem,
            ...defaultMenuItems.slice(tasksIndex + 1),
        ];
    };

    return <WfoPageTemplate {...props} overrideMenuItems={overrideMenuItems} />;
};
