// Shared helpers for the dev-only checks. Serves the repo root on a random local port.
import httpServer from 'http-server';
import { chromium } from 'playwright';

export const VIEWPORTS = [
  { name: '390', width: 390, height: 844, mobile: true },
  { name: '768', width: 768, height: 1024, mobile: false },
  { name: '1366', width: 1366, height: 768, mobile: false },
];

export function startServer() {
  return new Promise((resolve) => {
    const server = httpServer.createServer({ root: new URL('..', import.meta.url).pathname, cache: -1 });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.server.address();
      resolve({ url: `http://127.0.0.1:${port}/`, close: () => server.close() });
    });
  });
}

// Runs fn(browser, baseUrl) with a local server and Chromium, then cleans up.
export async function withSite(fn) {
  const srv = await startServer();
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
  });
  try {
    return await fn(browser, srv.url);
  } finally {
    await browser.close();
    srv.close();
  }
}

export async function openPage(browser, url, vp, opts = {}) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    isMobile: vp.mobile,
    deviceScaleFactor: 1,
    ...opts,
  });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  // Make lazy images load so their size can be measured.
  await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => (i.loading = 'eager')));
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
  return { ctx, page };
}
