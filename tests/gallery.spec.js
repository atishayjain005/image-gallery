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
