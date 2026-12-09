import { ShopOverviewContact, ShopStaticTexts } from './types';

export const NOT_AVAILABLE = '–';

/** An href for a website a user typed in the shop config, which often lacks the scheme. */
export const websiteHref = (website: string): string => {
    const trimmed = website.trim();
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

/** The two address lines: the street and "zipcode city". Empty parts are left out. */
export const formatAddress = ({
    address,
    zipCode,
    city,
}: Pick<ShopOverviewContact, 'address' | 'zipCode' | 'city'>): string[] =>
    [
        address.trim(),
        [zipCode.trim(), city.trim()].filter(Boolean).join(' '),
    ].filter(Boolean);

export const formatCount = (count: number | null): string =>
    count === null
        ? NOT_AVAILABLE
        : new Intl.NumberFormat('nl-NL').format(count);

/** "12" -> "12+" for a figure that is only a lower bound; a figure that is not available stays a dash. */
export const lowerBound = (
    text: string,
    value: number | null,
    capped: boolean,
): string => (capped && value !== null ? `${text}+` : text);

export const formatEuro = (amount: number | null): string =>
    amount === null
        ? NOT_AVAILABLE
        : new Intl.NumberFormat('nl-NL', {
              style: 'currency',
              currency: 'EUR',
          }).format(amount);

export type TextSection = {
    key: keyof ShopStaticTexts;
    label: string;
    text: string;
};

const TEXT_SECTIONS: { key: keyof ShopStaticTexts; label: string }[] = [
    { key: 'about', label: 'About' },
    { key: 'terms', label: 'Terms and conditions' },
    { key: 'privacyPolicy', label: 'Privacy policy' },
    { key: 'returnPolicy', label: 'Return policy' },
];

/** The texts of a language as sections in a fixed order; a text that is not set stays an empty string. */
export const textSections = (texts: ShopStaticTexts): TextSection[] =>
    TEXT_SECTIONS.map(({ key, label }) => ({
        key,
        label,
        text: texts[key] ?? '',
    }));
