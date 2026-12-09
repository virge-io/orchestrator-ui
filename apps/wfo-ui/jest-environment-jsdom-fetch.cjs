// jsdom has no fetch. The RTK Query base query of the UI components needs fetch, Request, Response
// and Headers, and Node's Request only accepts Node's own AbortSignal, so all of them come from Node.
const { TestEnvironment: JSDOMEnvironment } = require('jest-environment-jsdom');

class JSDOMWithFetchEnvironment extends JSDOMEnvironment {
    constructor(...args) {
        super(...args);
        Object.assign(this.global, {
            fetch,
            Request,
            Response,
            Headers,
            AbortController,
            AbortSignal,
        });
    }
}

module.exports = JSDOMWithFetchEnvironment;
