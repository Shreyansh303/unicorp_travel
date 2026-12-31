/** axe on Home states the page scans do not reach: the open menu and an open question. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).withTags(tags).analyze()).violations.map((violation) => ({
    rule: violation.id,
    targets: violation.nodes.map((node) => node.target.join(' ')),
  }));

for (const width of [375, 800]) {
  test(`the open menu has no axe violations at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/');
    await page.locator('details[data-menu] summary').click();
    await expect(page.getByRole('navigation', { name: 'Main (menu)' })).toBeVisible();
    expect(await violations(page)).toEqual([]);
  });
}

test('an open question on Home has no axe violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#faqs [aria-expanded], #faqs summary').first().click();
  expect(await violations(page)).toEqual([]);
});
