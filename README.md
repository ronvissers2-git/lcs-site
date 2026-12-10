# LCS site (draft)

Sustainable On-Prem AI Clusters for Universities and Schools: a one-page static site.

- **Live site:** https://ronvissers2-git.github.io/lcs-site/
- **Status:** first draft for review. The page carries `<meta name="robots" content="noindex">` so search engines skip it. **Keep `noindex` until the site is approved for publication.**
- **Stack:** plain HTML and CSS at the repo root (`index.html`, `styles.css`, `img/`). No build step.

## Deploying

GitHub Pages serves the `main` branch from the repo root. **Pushing to `main` deploys the live site**, so make changes on a branch and open a pull request; merge only after the checks pass and the change is reviewed.

## Running the checks locally

Needs Node 22 and Google Chrome (for Lighthouse). Dev tooling lives in `package.json`, `tools/` and `.github/`; none of it is part of the site.

```sh
npm ci
npx playwright install chromium      # once
export CHROME_PATH=/usr/bin/google-chrome   # path to your Chrome, for Lighthouse

npm run check:html        # html-validate
npm run check:links       # local links, plus every href="#..." must match an id (external links are skipped)
npm run check:noindex     # fails if the noindex robots meta tag is missing from index.html
npm run check:site        # builds _site/ (only site files) and checks no tooling files and no missing referenced files
npm run check:aspect      # images within 2% of natural aspect ratio at 390/768/1366px
npm run check:contrast    # axe-core WCAG AA colour contrast at 390/768/1366px
npm run check:anchors     # every nav link lands with its heading visible (also with reduced motion)
npm run check:lighthouse  # Lighthouse CI, mobile then desktop: accessibility and best-practices >= 0.95
npm run check             # all of the above
```

The same checks run in GitHub Actions (`.github/workflows/checks.yml`) on every pull request and push.
