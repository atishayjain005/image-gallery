const { test, expect } = require('@playwright/test');
for (const width of [320, 768, 1280]) {
  test(`gallery fits ${width}px without cropping photos`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator('.head')).toBeVisible();
    await page.locator('.head').hover();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const img of await page.locator('img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
      const ratio = await img.evaluate(el => (el.clientWidth / el.clientHeight) / (el.naturalWidth / el.naturalHeight));
      expect(ratio).toBeCloseTo(1, 1);
    }
  });
}
test('keyboard skip link reaches meaningful gallery content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to gallery' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Image gallery');
  await expect(page.getByRole('img', { name: /visitor walking/ })).toHaveCount(1);
  await expect(page.getByRole('img', { name: /Six worn metal/ })).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.locator('.head').evaluate(el => getComputedStyle(el).transitionDuration)).toBe('0s');
});
test('navigation resolves real pages and provides a route home', async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/');
  for (const [name, heading] of [['About Us', 'About this gallery'], ['Contact Us', 'Contact and feedback']]) {
    await page.getByRole('link', { name, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.locator('nav [aria-current="page"]')).toHaveText(name);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const link of await page.locator('a[href]').all()) {
      const href = await link.getAttribute('href');
      if (!href.startsWith('http') && !href.startsWith('#')) expect((await request.get(href)).status()).toBe(200);
    }
    await page.getByRole('link', { name: 'Return to gallery' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Image gallery');
  }
});
test('gallery renders without third-party resources or JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const external = [];
  page.on('request', req => { if (!req.url().startsWith('http://127.0.0.1:4179')) external.push(req.url()); });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Image gallery', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'About Us', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'About this gallery' })).toBeVisible();
  expect(external).toEqual([]);
  await context.close();
});
test('image slots remain stable while photos are unavailable', async ({ page }) => {
  await page.route('**/*.jpg', route => route.abort());
  await page.goto('/');
  const images = page.locator('img');
  for (const img of await images.all()) {
    const box = await img.boundingBox();
    expect(box.height).toBeGreaterThan(100);
    expect(await img.getAttribute('alt')).toBeTruthy();
  }
});
test('capture mobile and desktop gallery for visual review', async ({ page }, testInfo) => {
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    for (const img of await page.locator('img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
    }
    await page.locator('img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
    await page.screenshot({ path: testInfo.outputPath(`gallery-${width}.png`), fullPage: true });
  }
});
