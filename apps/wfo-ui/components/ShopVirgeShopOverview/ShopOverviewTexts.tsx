import React, { FC, useState } from 'react';

import {
    EuiAccordion,
    EuiPanel,
    EuiSpacer,
    EuiTab,
    EuiTabs,
    EuiText,
    EuiTitle,
} from '@elastic/eui';

import { textSections } from './overviewFormat';
import { ShopOverviewLanguage } from './types';

/** The middle column: a tab per language, with the about and policy texts of that language. */
export const ShopOverviewTexts: FC<{ languages: ShopOverviewLanguage[] }> = ({
    languages,
}) => {
    const [selectedSlot, setSelectedSlot] = useState(languages[0]?.slot);
    // Fall back to the first language if the selected one disappeared.
    const selected =
        languages.find((language) => language.slot === selectedSlot) ??
        languages[0];

    if (!selected) {
        return (
            <EuiText size="s" color="subdued">
                No languages are set for this shop.
            </EuiText>
        );
    }

    return (
        <div data-testid="shopvirge-overview-texts">
            <EuiTitle size="xs">
                <h3>Languages</h3>
            </EuiTitle>
            <EuiTabs size="s" bottomBorder>
                {languages.map((language) => (
                    <EuiTab
                        key={language.slot}
                        isSelected={language.slot === selected.slot}
                        onClick={() => setSelectedSlot(language.slot)}
                        data-testid={`shopvirge-language-${language.slot}`}
                    >
                        {language.name}
                        {language.code && ` (${language.code.toUpperCase()})`}
                    </EuiTab>
                ))}
            </EuiTabs>
            <EuiSpacer size="m" />
            {textSections(selected.staticTexts).map(({ key, label, text }) => (
                <React.Fragment key={`${selected.slot}-${key}`}>
                    <EuiPanel hasBorder paddingSize="m" hasShadow={false}>
                        <EuiAccordion
                            id={`shopvirge-text-${selected.slot}-${key}`}
                            buttonContent={<strong>{label}</strong>}
                            initialIsOpen={key === 'about'}
                            paddingSize="s"
                        >
                            {text ? (
                                // Plain text on purpose: the texts are shop-owner input.
                                <EuiText
                                    size="s"
                                    css={{ whiteSpace: 'pre-wrap' }}
                                >
                                    {text}
                                </EuiText>
                            ) : (
                                <EuiText size="s" color="subdued">
                                    No text set.
                                </EuiText>
                            )}
                        </EuiAccordion>
                    </EuiPanel>
                    <EuiSpacer size="s" />
                </React.Fragment>
            ))}
        </div>
    );
};
