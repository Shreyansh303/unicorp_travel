/**
 * The client logo row on Home and Corporate travel: every client in site.ts that has a logo, a
 * second copy hidden from assistive technology, slow movement by transform only, a pause under the
 * pointer, no buttons (user decision) and a static grid with reduced motion.
 */
import { expect, test, type Page } from '@playwright/test';
import { site } from '../../src/config/site';

const strip = (page: Page) => page.locator('#clients');
const track = (page: Page) => page.locator('.strip-track');
const withLogo = site.clients.filter((client) => client.logo).map((client) => client.name);

for (const path of ['/', '/corporate-travel']) {
  test(`shows every client logo, named, on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(strip(page).getByRole('heading', { level: 2 })).toHaveText('Our clients');
    expect(withLogo.length).toBe(17);
    const alts = (selector: string) =>
      strip(page)
        .locator(selector)
        .evaluateAll((els) => els.map((el) => el.getAttribute('alt')));
    expect(await alts('.strip-set:not([aria-hidden]) img')).toEqual(withLogo);
    expect(await alts('.strip-set[aria-hidden="true"] img')).toEqual(withLogo.map(() => ''));
    await expect(strip(page).locator('img:not([loading="lazy"])')).toHaveCount(0);
    await expect(strip(page).getByRole('button')).toHaveCount(0);
  });
}

test('Home lists the memberships under the logos', async ({ page }) => {
  await page.goto('/');
  const items = strip(page).locator('[data-memberships-row] li');
  await expect(items).toHaveCount(site.memberships.length);
  for (const [index, membership] of site.memberships.entries()) {
    for (const line of membership.caption) await expect(items.nth(index)).toContainText(line);
  }
});

test('moves slowly by transform only, and pauses under the pointer', async ({ page }) => {
  await page.goto('/');
  await strip(page).scrollIntoViewIfNeeded();
  const look = await track(page).evaluate((el) => ({
    seconds: parseFloat(getComputedStyle(el).animationDuration),
    state: getComputedStyle(el).animationPlayState,
    properties: [
      ...new Set(
        el
          .getAnimations()
          .flatMap((a) => (a.effect as KeyframeEffect).getKeyframes())
          .flatMap((frame) => Object.keys(frame))
          .filter((key) => !['offset', 'easing', 'composite', 'computedOffset'].includes(key)),
      ),
    ],
  }));
  expect(look.seconds).toBeGreaterThanOrEqual(40);
  expect(look.state).toBe('running');
  expect(look.properties).toEqual(['transform']);
  await page.locator('[data-strip]').hover();
  await expect(track(page)).toHaveCSS('animation-play-state', 'paused');
});

for (const width of [375, 2560]) {
  test(`the row fills a ${width}px screen without a gap`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const set = await page.locator('.strip-set').first().boundingBox();
    expect(set?.width ?? 0).toBeGreaterThanOrEqual(width);
  });
}

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('is a static, wrapped grid', async ({ page }) => {
    await page.goto('/');
    await expect(track(page)).toHaveCSS('animation-name', 'none');
    await expect(strip(page).locator('.strip-set[aria-hidden="true"]')).toBeHidden();
    const box = await page.locator('.strip-set').first().boundingBox();
    expect(box?.width ?? 0).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
  });
});
