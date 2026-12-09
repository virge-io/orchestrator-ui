const nextJest = require('next/jest');

const createJestConfig = nextJest({
    // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
    dir: './',
});

// Dependencies that ship ESM-only builds and must be transformed to CommonJS
// before Jest can require them.
const esmDependencies = [
    '@orchestrator-ui/orchestrator-ui-components',
    'next-intl',
    'use-intl',
    'intl-messageformat',
    '@formatjs/.*',
    '@apidevtools/json-schema-ref-parser',
];

// The entry for "uuid" in the moduleNameMapper can be removed when EUI no longer pulls in an ESM-only uuid.
// https://github.com/uuidjs/uuid/blob/main/CHANGELOG.md#900-2022-09-05
const customJestConfig = {
    displayName: 'Wfo-UI Tests',
    // Optional local checkout of the component library, see use-local-orchestrator-ui-components.sh
    testPathIgnorePatterns: [
        '/node_modules/',
        '<rootDir>/orchestrator-ui-components/',
    ],
    transformIgnorePatterns: [
        // pnpm nests packages as node_modules/.pnpm/<pkg>/node_modules/<pkg>, so allow that prefix too.
        `/node_modules/(?!(?:\\.pnpm/[^/]+/node_modules/)?(${esmDependencies.join('|')})/)`,
        '^.+\\.module\\.(css|sass|scss)$',
    ],
    resetMocks: true,
    coveragePathIgnorePatterns: [],
    collectCoverageFrom: ['<rootDir>/src/**/*.{js,ts,tsx}'],
    coverageThreshold: null,
    testEnvironment: 'jsdom',
    transform: {
        '^.+\\.tsx?$': 'babel-jest',
        '^.+\\.jsx?$': 'babel-jest',
    },
    setupFilesAfterEnv: ['@testing-library/jest-dom'],
    moduleDirectories: ['node_modules'],
    moduleFileExtensions: ['js', 'jsx', 'json', 'ts', 'tsx'],
    moduleNameMapper: { '^uuid$': '<rootDir>/test/uuidStub.cjs' },
};

module.exports = async () => {
    const config = await createJestConfig(customJestConfig)();
    // next/jest puts its own transformIgnorePatterns first, ignoring every node_modules package that is
    // not in transpilePackages. That also blocks the ESM-only dependencies listed above, so only the
    // patterns of this file are kept.
    config.transformIgnorePatterns = customJestConfig.transformIgnorePatterns;
    return config;
};
