# React API State Lab

A small React example for reviewing API states before a backend is ready. The same Mock Service Worker handlers run in the browser demo and the Node test suite. The fixtures are fictional; no account, API key, or remote backend is required.

## Run locally

Requires Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
npm test
npm run build
```

Open the local URL printed by Vite. Choose **Success**, **Empty**, or **Error → retry**. The last scenario returns 503 on the first request and succeeds after you press **Retry**. Reselecting the scenario resets the fixture. The built-in delay also exposes the loading state. MSW's browser worker is generated during installation, rather than maintained as project code.

## What is tested?

The tests exercise real fetch calls intercepted by MSW's Node integration, and verify how the state adapter treats success, empty responses, HTTP errors, retries, resetting a scenario, and cancellation. They do not replace end-to-end browser, screen-reader, or production-backend testing.

The intended users are frontend developers, designers, and QA reviewers who need a reproducible API-state example. Feedback on additional scenarios is welcome.

## License

MIT. Dependencies retain their own licenses.
