import React, { FC } from 'react';

import { EuiToolTip } from '@elastic/eui';
import { WfoInsyncIcon } from '@orchestrator-ui/orchestrator-ui-components';

type ShopVirgeInsyncIconProps = {
    insync: boolean;
    shopId: string;
};

/** The library's in-sync icon (green check / red minus) with a text alternative. */
export const ShopVirgeInsyncIcon: FC<ShopVirgeInsyncIconProps> = ({
    insync,
    shopId,
}) => {
    const label = insync ? 'In sync' : 'Out of sync';

    return (
        <EuiToolTip
            content={label}
            anchorProps={{ style: { display: 'flex' } }}
        >
            <span
                role="img"
                aria-label={label}
                tabIndex={0}
                data-testid={`shopvirge-insync-${shopId}`}
                data-insync={insync}
                style={{ display: 'inline-flex' }}
            >
                <WfoInsyncIcon inSync={insync} />
            </span>
        </EuiToolTip>
    );
};
