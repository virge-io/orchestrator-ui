// uuid@14 (pulled in by EUI) ships ESM only, which Jest cannot require. The UI never depends on
// real uuids in tests, so a CommonJS stand-in on top of Node's crypto is enough.
const { randomUUID } = require('node:crypto');

module.exports = {
    v1: randomUUID,
    v4: randomUUID,
    validate: (value) => typeof value === 'string' && value.length === 36,
};
