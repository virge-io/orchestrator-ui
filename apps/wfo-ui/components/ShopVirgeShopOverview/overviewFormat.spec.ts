import { describe, expect, it } from '@jest/globals';

import {
    NOT_AVAILABLE,
    formatAddress,
    formatCount,
    formatEuro,
    lowerBound,
    textSections,
    websiteHref,
} from './overviewFormat';

// Intl puts a no-break space between the euro sign and the amount.
const plain = (value: string) => value.replace(/\s/g, ' ');

describe('websiteHref', () => {
    it('adds https:// to a website without a scheme', () => {
        expect(websiteHref('www.dekorst.example')).toBe(
            'https://www.dekorst.example',
        );
    });

    it('keeps an existing scheme', () => {
        expect(websiteHref('http://dekorst.example')).toBe(
            'http://dekorst.example',
        );
        expect(websiteHref('HTTPS://dekorst.example')).toBe(
            'HTTPS://dekorst.example',
        );
    });

    it('trims surrounding whitespace', () => {
        expect(websiteHref('  dekorst.example ')).toBe(
            'https://dekorst.example',
        );
    });
});

describe('formatAddress', () => {
    it('gives the street and "zipcode city"', () => {
        expect(
            formatAddress({
                address: 'Broodstraat 12',
                zipCode: '1011 AB',
                city: 'Amsterdam',
            }),
        ).toEqual(['Broodstraat 12', '1011 AB Amsterdam']);
    });

    it('leaves out parts that are not set', () => {
        expect(
            formatAddress({ address: '', zipCode: '', city: 'Amsterdam' }),
        ).toEqual(['Amsterdam']);
        expect(formatAddress({ address: '', zipCode: '', city: '' })).toEqual(
            [],
        );
    });
});

describe('formatCount', () => {
    it('formats with Dutch grouping', () => {
        expect(formatCount(1234)).toBe('1.234');
        expect(formatCount(0)).toBe('0');
    });

    it('shows a dash when the figure is not available', () => {
        expect(formatCount(null)).toBe(NOT_AVAILABLE);
    });
});

describe('formatEuro', () => {
    it('formats as euros', () => {
        expect(plain(formatEuro(1234.5))).toBe('€ 1.234,50');
        expect(plain(formatEuro(0))).toBe('€ 0,00');
    });

    it('shows a dash when the figure is not available', () => {
        expect(formatEuro(null)).toBe(NOT_AVAILABLE);
    });
});

describe('textSections', () => {
    it('lists the texts in a fixed order with their labels', () => {
        const sections = textSections({
            returnPolicy: 'r',
            privacyPolicy: 'p',
            terms: 't',
            about: 'a',
        });

        expect(sections.map(({ key }) => key)).toEqual([
            'about',
            'terms',
            'privacyPolicy',
            'returnPolicy',
        ]);
        expect(sections.map(({ label }) => label)).toEqual([
            'About',
            'Terms and conditions',
            'Privacy policy',
            'Return policy',
        ]);
        expect(sections.map(({ text }) => text)).toEqual(['a', 't', 'p', 'r']);
    });

    it('keeps a text that is not set as an empty string', () => {
        const sections = textSections({
            about: 'a',
            terms: '',
        } as Parameters<typeof textSections>[0]);

        expect(sections.find(({ key }) => key === 'privacyPolicy')?.text).toBe(
            '',
        );
    });
});

describe('lowerBound', () => {
    it('adds a plus to a capped figure', () => {
        expect(lowerBound('12', 12, true)).toBe('12+');
        expect(lowerBound('€ 0,00', 0, true)).toBe('€ 0,00+');
    });

    it('leaves an exact figure alone', () => {
        expect(lowerBound('12', 12, false)).toBe('12');
    });

    it('never puts a plus on a figure that is not available', () => {
        expect(lowerBound(NOT_AVAILABLE, null, true)).toBe(NOT_AVAILABLE);
    });
});
