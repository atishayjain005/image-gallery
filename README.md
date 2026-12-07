# Something — Image gallery

A static HTML/CSS practice gallery from 2019. The original bridge backdrop, motivational quote and alternating photo layout are retained. Recent repairs add responsive sizing, descriptive image text, keyboard navigation and working About/Contact pages.

## Run locally

Python 3 serves the site without a build step:

```sh
python3 -m http.server 4179 --bind 127.0.0.1
```

Open http://127.0.0.1:4179. Do not run this server alongside the test command on the same port.

## Verify

Node.js 22 and Python 3 are required for development checks; the website itself needs neither JavaScript nor npm packages.

```sh
npm ci
npx playwright install chromium
npm test
npm audit
```

The Chromium suite checks 320/768/1280px layouts, natural image proportions, keyboard skip navigation, headings/alt text, reduced motion, real navigation targets, rendering without JavaScript or remote presentation resources, and image-space preservation on failed downloads. GitHub Actions runs the same tests on Ubuntu 24.04. There is no bundler, TypeScript compiler or separate application JavaScript lint step.

## Hosting and release

Existing free GitHub Pages: https://atishayjain005.github.io/image-gallery/

Pages currently publishes `master` from the repository root. Pushing a feature branch or opening a PR does **not** deploy it. After review and resolution of the image-rights backlog, merge and verify the Pages build plus the public Home → About → Home → Contact flow on mobile and desktop. No new service, credentials or paid hosting is needed.

The original JPEGs are preserved; bounded 1600px display copies avoid a Chromium decode failure in the 50-megapixel workshop source. Image authorship/reuse permissions are not recorded. This change does not establish ownership or a license. Confirm provenance before expanding publication; additional responsive variants remain follow-up work. The contact page directs readers to the actual repository and does not pretend to send a message.

See [the improvement log](docs/improvement-log.md) for scope, risks and backlog.
