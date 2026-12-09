import { MouseEvent } from 'react';

import { useRouter } from 'next/router';

/**
 * Props for an EUI link or button that has a real `href` (so "open in new tab" works) but
 * navigates client-side on a plain click.
 */
export const useRouterLink = () => {
    const router = useRouter();

    return (href: string) => ({
        href,
        onClick: (event: MouseEvent) => {
            if (
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }
            event.preventDefault();
            router.push(href);
        },
    });
};
