/**
 * /holidays and /services on phones (below 768px): the crossfading photo with the title and buttons
 * in the first screen, the filters in a sheet, six holidays then "Show more", the service photo
 * tiles, the folded callback form, the same links as at 1366 and no overflow.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const hrefs = (page: Page, selector: string) =>
  page.evaluate(
    (sel) =>
      Array.from(document.querySelectorAll<HTMLAnchorElement>(sel))
        .map((a) => a.getAttribute('href'))
        .sort(),
    selector,
  );

const cards = (page: Page) => page.locator('[data-package]:visible');

for (const route of ['/holidays', '/services']) {
  test.describe(`phone ${route}`, () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('photo, title and the primary action sit in the first screen', async ({ page }) => {
      await page.goto(route);
      const photo = await page.locator('[data-hero-fade]').boundingBox();
      expect(photo?.width ?? 0).toBeGreaterThanOrEqual(389);
      expect(photo?.height ?? 0).toBeGreaterThan(400);
      const button = await page.locator('.hero-actions .btn').first().boundingBox();
      expect((button?.y ?? 0) + (button?.height ?? 0)).toBeLessThan(844);
      await expect(page.locator('h1')).toHaveCount(1);
    });

    for (const size of [
      { width: 320, height: 640 },
      { width: 375, height: 667 },
      { width: 390, height: 844 },
    ]) {
      test(`the breadcrumb sits above the title and clear of the button at ${size.width}`, async ({
        page,
      }) => {
        await page.setViewportSize(size);
        await page.goto(route);
        await page.waitForTimeout(1200);
        const crumbs = await page.locator('.hero-text .crumbs').boundingBox();
        const title = await page.locator('h1').boundingBox();
        const button = await page.locator('.hero-actions .btn').first().boundingBox();
        expect((crumbs?.y ?? 0) + (crumbs?.height ?? 0)).toBeLessThanOrEqual(title?.y ?? 0);
        expect((crumbs?.y ?? 0) + (crumbs?.height ?? 0)).toBeLessThanOrEqual(button?.y ?? 0);
      });
    }

    test('the action stays above the bar on a 375x667 phone', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto(route);
      const button = await page.locator('.hero-actions .btn').first().boundingBox();
      const bar = await page.locator('.floating-main .floating-icon').boundingBox();
      expect((button?.y ?? 0) + (button?.height ?? 0)).toBeLessThanOrEqual(bar?.y ?? 0);
    });

    test('no sideways overflow at 320', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(route);
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width).toBeLessThanOrEqual(320);
    });

    test('the crossfade still advances', async ({ page }) => {
      await page.addInitScript(() => {
        document.addEventListener('DOMContentLoaded', () => {
          const style = document.createElement('style');
          style.textContent = ':root{--duration-photo-hold:400ms;--duration-photo-fade:100ms}';
          document.head.append(style);
        });
      });
      await page.goto(route);
      await page.waitForFunction(
        () => document.querySelector('[data-hero-fade]')?.hasAttribute('data-fade-index'),
        undefined,
        { timeout: 15_000 },
      );
    });

    test('axe finds no violations', async ({ page }) => {
      await page.goto(route);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  });

  test.describe(`reduced motion ${route}`, () => {
    test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

    test('photo 1 stays', async ({ page }) => {
      await page.goto(route);
      await page.waitForTimeout(2500);
      await expect(page.locator('[data-hero-fade] [data-slide]')).toHaveCount(1);
      expect(await page.locator('[data-hero-fade]').getAttribute('data-fade-index')).toBeNull();
    });
  });
}

test.describe('phone /holidays list', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('a Filters button opens a sheet with one row per group', async ({ page }) => {
    await page.goto('/holidays');
    await page.locator('[data-holiday-filters][data-bound]').waitFor({ state: 'attached' });
    await page.locator('[data-sheet-open]').click();
    const rows = page.locator('[data-sheet] [data-drop-btn]');
    await expect(rows).toHaveCount(5);
    await rows.first().click();
    const chip = page.locator('[data-drop="type"] .chip').first();
    await chip.click();
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await expect(rows.first()).toHaveClass(/is-active/);
    expect(page.url()).toContain('type=');
  });

  test('six holidays first, then Show more reveals the rest', async ({ page }) => {
    await page.goto('/holidays');
    const total = await page.locator('[data-package]').count();
    expect(total).toBeGreaterThan(6);
    await expect(cards(page)).toHaveCount(6);
    await page.getByRole('button', { name: 'Show more' }).click();
    await expect(cards(page)).toHaveCount(total);
    await expect(page.getByRole('button', { name: 'Show more' })).toBeHidden();
  });

  test('Show more follows the filtered set', async ({ page }) => {
    await page.goto('/holidays');
    const total = await page.locator('[data-package]').count();
    await page.getByRole('button', { name: 'Show more' }).click();
    await page.locator('[data-sheet-open]').click();
    const options = page.locator('[data-drop-panel] .chip');
    const count = await options.count();
    for (let i = 0; i < count; i++) {
      // Open the option's dropdown if it is closed.
      const group = await options
        .nth(i)
        .evaluate((el) => el.closest<HTMLElement>('[data-drop]')?.dataset['drop'] ?? '');
      const button = page.locator(`[data-drop="${group}"] [data-drop-btn]`);
      if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
      await options.nth(i).click();
      const matching = await page.locator('[data-package]:not([hidden])').count();
      await expect(page.getByRole('status')).toContainText(`Showing ${matching} of ${total}`);
      await expect(cards(page)).toHaveCount(Math.min(matching, 6));
      const more = page.getByRole('button', { name: 'Show more' });
      if (matching > 6) await expect(more).toBeVisible();
      else await expect(more).toBeHidden();
      await options.nth(i).click();
    }
    await page.locator('[data-sheet-go]').click();
    // Clearing the filters brings the first six and the button back.
    await expect(cards(page)).toHaveCount(6);
    await expect(page.getByRole('button', { name: 'Show more' })).toBeVisible();
  });

  test('the callback form is folded', async ({ page }) => {
    await page.goto('/holidays');
    await expect(page.locator('[aria-controls="callback-fold"]')).toBeVisible();
  });

  test('the same links as at 1366', async ({ page }) => {
    await page.goto('/holidays');
    const phone = await hrefs(page, 'main a');
    await page.setViewportSize({ width: 1366, height: 900 });
    expect(await hrefs(page, 'main a')).toEqual(phone);
  });
});

test.describe('phone /services tiles', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('services are photo tiles, two in a row, with the same links as at 1366', async ({
    page,
  }) => {
    await page.goto('/services');
    const tiles = page.locator('.tile');
    // Nine business services and three for personal travel.
    await expect(tiles).toHaveCount(12);
    const [first, second] = await Promise.all([
      tiles.nth(0).boundingBox(),
      tiles.nth(1).boundingBox(),
    ]);
    expect(Math.round(first?.y ?? 0)).toBe(Math.round(second?.y ?? 1));
    // Airport assistance has no page of its own, so its tile is not a link.
    await expect(page.locator('.tile a')).toHaveCount(11);
    const phone = await hrefs(page, '.tile a');
    await page.setViewportSize({ width: 1366, height: 900 });
    expect(await hrefs(page, '.tile a')).toEqual(phone);
  });
});

test.describe('1366 listing page is unchanged in shape', () => {
  test.use({ viewport: { width: 1366, height: 900 } });

  test('all holidays show and no Show more button', async ({ page }) => {
    await page.goto('/holidays');
    const total = await page.locator('[data-package]').count();
    await expect(cards(page)).toHaveCount(total);
    await expect(page.locator('[data-show-more]')).toBeHidden();
    await expect(page.locator('[data-drop-btn]')).toHaveCount(5);
  });
});
