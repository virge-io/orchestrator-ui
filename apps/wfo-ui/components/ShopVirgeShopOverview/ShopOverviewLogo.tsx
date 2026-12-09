import React, { FC, useState } from 'react';

/**
 * The most space the logo takes on the page. ShopVirge puts no limit on an uploaded logo (any file,
 * any size, any aspect ratio), so the page has to bound it. The storefront shows it 66 px high in
 * the header and 100 px high in the footer; this is a little more than that, and wide logos get
 * more room than tall ones.
 */
export const SHOP_LOGO_MAX_HEIGHT = 96;
export const SHOP_LOGO_MAX_WIDTH = 240;

/** The shop logo, left aligned under the "Return to overview" link. Renders nothing without a (loadable) logo. */
export const ShopOverviewLogo: FC<{ logoUrl?: string; shopName: string }> = ({
    logoUrl,
    shopName,
}) => {
    // Keyed by url: a broken image of one shop must not hide the logo of the next.
    const [failedUrl, setFailedUrl] = useState<string>();

    if (!logoUrl || failedUrl === logoUrl) {
        return null;
    }

    return (
        <div data-testid="shopvirge-overview-logo" style={{ marginBottom: 16 }}>
            {/* A plain img: the logo is an arbitrary remote image, so next/image has no use here. */}
            <img
                src={logoUrl}
                alt={`Logo of ${shopName}`}
                onError={() => setFailedUrl(logoUrl)}
                style={{
                    display: 'block',
                    width: 'auto',
                    height: 'auto',
                    maxWidth: SHOP_LOGO_MAX_WIDTH,
                    maxHeight: SHOP_LOGO_MAX_HEIGHT,
                    objectFit: 'contain',
                    objectPosition: 'left center',
                }}
            />
        </div>
    );
};
