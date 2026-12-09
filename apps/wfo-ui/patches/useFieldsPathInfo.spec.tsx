/**
 * @jest-environment <rootDir>/jest-environment-jsdom-fetch.cjs
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';

import { beforeEach, describe, expect, it } from '@jest/globals';
import {
    EntityKind,
    emptyOrchestratorConfig,
    getOrchestratorStore,
    useFieldsPathInfo,
} from '@orchestrator-ui/orchestrator-ui-components';

// The global `jest` (not the one from @jest/globals) is what the transform hoists jest.mock() for,
// so the next-auth mock is in place before the component library is imported.
declare const jest: typeof import('@jest/globals').jest;

// Regression test for patches/@orchestrator-ui__orchestrator-ui-components@12.1.0.patch: the
// published useFieldsPathInfo retried a failed `search/paths` lookup on every render, forever.
// The column filter hook passes a new `fields` array each render, exactly like the probe below.

// Plain functions: resetMocks in jest.config.cjs would wipe the implementation of jest.fn() mocks.
jest.mock('next-auth/react', () => ({
    getSession: async () => null,
    getProviders: async () => null,
    signIn: async () => undefined,
    signOut: async () => undefined,
    useSession: () => ({ data: null, status: 'unauthenticated' }),
}));

// Makes React's act() flush effects, which RTK Query uses to start its requests.
(
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const COLUMNS = ['subscription.start_date', 'subscription.status'];

const Probe = () => {
    useFieldsPathInfo([...COLUMNS], EntityKind.SUBSCRIPTION);
    return null;
};

const json = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'content-type': 'application/json' },
    });

/** Renders the probe, lets every pending request and re-render settle, returns the path lookups made. */
const renderAndCountPathLookups = async (pathsResponse: () => Response) => {
    const fetchMock = jest.fn(async (request: Request) =>
        request.url.includes('search/paths') ? pathsResponse() : json(200, {}),
    );
    global.fetch = fetchMock as unknown as typeof fetch;

    const store = getOrchestratorStore({
        orchestratorConfig: {
            ...emptyOrchestratorConfig,
            orchestratorApiBaseUrl: 'http://localhost/api',
            authActive: false,
        },
        orchestratorComponentOverride: undefined,
        pydanticForm: { componentMatcherExtender: undefined },
        customApis: [],
    });
    const container = document.createElement('div');
    const root = createRoot(container);

    await act(async () => {
        root.render(
            <Provider store={store}>
                <Probe />
            </Provider>,
        );
    });
    // An endless retry loop keeps firing during this window, so a bounded count proves it stopped.
    for (let tick = 0; tick < 10; tick++) {
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 20));
        });
    }
    await act(async () => root.unmount());

    return fetchMock.mock.calls.filter(([request]) =>
        request.url.includes('search/paths'),
    ).length;
};

describe('useFieldsPathInfo', () => {
    beforeEach(() => {
        jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    it('looks every field up once when the lookup succeeds', async () => {
        const lookups = await renderAndCountPathLookups(() =>
            json(200, { leaves: [], components: [] }),
        );

        expect(lookups).toBe(COLUMNS.length);
    });

    it('does not retry a 403, which a retry cannot fix', async () => {
        const lookups = await renderAndCountPathLookups(() =>
            json(403, { detail: 'Not authorized', status: 403 }),
        );

        expect(lookups).toBe(COLUMNS.length);
    });

    it('retries a server error, but only up to three attempts per field', async () => {
        const lookups = await renderAndCountPathLookups(() =>
            json(500, { detail: 'Internal Server Error' }),
        );

        expect(lookups).toBe(COLUMNS.length * 3);
    });
});
