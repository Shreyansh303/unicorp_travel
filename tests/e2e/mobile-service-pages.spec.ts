/**
 * Service pages on phones (below 768px): the photo with the title and buttons in the first screen,
 * folded forms, questions closed at the start, the same links as at 1366 and no sideways overflow.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const routes = ['/services/visa-passport', '/services/hotels'];

const hrefs = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLAnchorElement>('main a, footer a'))
      .map((a) => a.getAttribute('href'))
      .sort(),
  );

for (const route of routes) {
  test.describe(`phone ${route}`, () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('the photo, title and buttons fill the first screen, clear of the bar', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto(route);
      expect((await page.locator('.hero-photo').boundingBox())?.width ?? 0).toBe(375);
      await expect(page.locator('h1')).toHaveCount(1);
      const button = await page.locator('.hero-actions .btn').first().boundingBox();
      const bar = await page.locator('.floating-main .floating-icon').boundingBox();
      expect((button?.y ?? 0) + (button?.height ?? 0)).toBeLessThanOrEqual(bar?.y ?? 0);
    });

    test('the enquiry form is folded, opens in place and focuses its first field', async ({
      page,
    }) => {
      await page.goto(route);
      const button = page.locator('[data-fold-button]').first();
      await expect(button).toBeVisible();
      await expect(button).toContainText('Make an enquiry');
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      const form = page.locator('#enquiry');
      await expect(form).toBeHidden();
      expect(await form.locator('input, select, textarea').count()).toBeGreaterThan(3);
      await button.click();
      await expect(form).toBeVisible();
      await expect(page.locator('#enquiry-name')).toBeFocused();
      const box = await page.locator('#enquiry-name').boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(56);
    });

    test('submitting empty shows the errors with the form open', async ({ page }) => {
      await page.goto(route);
      await page.locator('[data-fold-button]').first().click();
      await page.locator('#enquiry button[type="submit"]').click();
      await expect(page.locator('#enquiry [data-error-summary]')).toBeVisible();
      await expect(page.locator('#enquiry-name')).toHaveAttribute('aria-invalid', 'true');
    });

    test('questions are closed at the start and open from the keyboard, one at a time', async ({
      page,
    }) => {
      await page.goto(route);
      const questions = page.locator('.faq-list details');
      expect(await questions.count()).toBeGreaterThan(1);
      await expect(page.locator('.faq-list details[open]')).toHaveCount(0);
      await questions.nth(0).locator('summary').focus();
      await page.keyboard.press('Enter');
      await expect(questions.nth(0)).toHaveAttribute('open');
      await questions.nth(1).locator('summary').focus();
      await page.keyboard.press('Space');
      await expect(questions.nth(1)).toHaveAttribute('open');
      await expect(questions.nth(0)).not.toHaveAttribute('open');
    });

    test('has the same links as at 1366', async ({ page }) => {
      await page.setViewportSize({ width: 1366, height: 900 });
      await page.goto(route);
      const desktop = await hrefs(page);
      await page.setViewportSize({ width: 390, height: 844 });
      expect(await hrefs(page)).toEqual(desktop);
    });

    test('does not scroll sideways at 320px', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await page.goto(route);
      const widths = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(widths.scroll).toBeLessThanOrEqual(widths.client);
    });

    test('has no axe violations with the form closed and open', async ({ page }) => {
      const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
      await page.goto(route);
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 500) {
          window.scrollTo(0, y);
          await new Promise((resolve) => setTimeout(resolve, 30));
        }
        window.scrollTo(0, 0);
      });
      // Let the reveal transitions finish, so no text is caught half faded.
      await page.waitForTimeout(800);
      const closed = await new AxeBuilder({ page }).withTags(tags).analyze();
      expect(closed.violations.map((v) => v.id)).toEqual([]);
      await page.locator('[data-fold-button]').first().click();
      // Back to the top, so no link happens to sit half under the contact bar.
      await page.evaluate(() => window.scrollTo(0, 0));
      const open = await new AxeBuilder({ page }).withTags(tags).analyze();
      expect(open.violations.map((v) => v.id)).toEqual([]);
    });
  });
}
