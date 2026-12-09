import React, { FC } from 'react';

import {
    EuiDescriptionList,
    EuiHorizontalRule,
    EuiLink,
    EuiText,
    EuiTitle,
} from '@elastic/eui';

import { displayDomain } from '../ShopVirgeDashboard/filterShops';
import { NOT_AVAILABLE, formatAddress, websiteHref } from './overviewFormat';
import { ShopOverview } from './types';

const orDash = (value?: string | null) => value || NOT_AVAILABLE;

/** The left column: company, billing contact, contact details, legal info and analytics id. */
export const ShopOverviewDetails: FC<{ overview: ShopOverview }> = ({
    overview,
}) => {
    const { customer, contact, legal, googleAnalyticsId } = overview;
    const companyName = contact.company || customer.companyName;
    const addressLines = formatAddress(contact);

    return (
        <div data-testid="shopvirge-overview-details">
            <EuiTitle size="s">
                <h2>{orDash(companyName)}</h2>
            </EuiTitle>
            <EuiText size="s" color="subdued" data-testid="shopvirge-billing">
                Billing contact: {orDash(customer.billingContactName)}
                {customer.billingContactEmail && (
                    <>
                        {' '}
                        (
                        <EuiLink
                            href={`mailto:${customer.billingContactEmail}`}
                        >
                            {customer.billingContactEmail}
                        </EuiLink>
                        )
                    </>
                )}
            </EuiText>
            <EuiText size="s">
                {contact.website ? (
                    <EuiLink
                        href={websiteHref(contact.website)}
                        target="_blank"
                        external
                        data-testid="shopvirge-website"
                    >
                        {displayDomain(websiteHref(contact.website))}
                    </EuiLink>
                ) : (
                    NOT_AVAILABLE
                )}
            </EuiText>

            <EuiHorizontalRule margin="m" />
            <EuiDescriptionList
                compressed
                listItems={[
                    {
                        title: 'Phone',
                        description: contact.phone ? (
                            <EuiLink href={`tel:${contact.phone}`}>
                                {contact.phone}
                            </EuiLink>
                        ) : (
                            NOT_AVAILABLE
                        ),
                    },
                    {
                        title: 'Email',
                        description: contact.email ? (
                            <EuiLink href={`mailto:${contact.email}`}>
                                {contact.email}
                            </EuiLink>
                        ) : (
                            NOT_AVAILABLE
                        ),
                    },
                    {
                        title: 'Address',
                        description: addressLines.length
                            ? addressLines.map((line) => (
                                  <div key={line}>{line}</div>
                              ))
                            : NOT_AVAILABLE,
                    },
                ]}
            />

            <EuiHorizontalRule margin="m" />
            <EuiDescriptionList
                compressed
                listItems={[
                    { title: 'BTW', description: orDash(legal.btwNumber) },
                    { title: 'KvK', description: orDash(legal.kvkNumber) },
                ]}
            />

            <EuiHorizontalRule margin="m" />
            <EuiDescriptionList
                compressed
                listItems={[
                    {
                        title: 'Google Analytics ID',
                        description: orDash(googleAnalyticsId),
                    },
                ]}
            />
        </div>
    );
};
