/**
 * The footer: the same links at every width, 44px tap targets on phones, and nothing hidden behind
 * the contact bar.
 */
import { expect, test, type Page } from '@playwright/test';
import { footerLinks, legalLinks } from '../../src/lib/nav';
import { shown, site } from '../../src/config/site';

const footer = (page: Page) => page.locator('footer.site-footer');
const links = (page: Page) =>
  footer(page)
    .locator('a')
    .evaluateAll((els) =>
      els.map((el) => `${el.textContent?.trim()} -> ${el.getAttribute('href')}`),
    );

test('lists the company pages, the legal pages and the company numbers', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/');
  const found = await links(page);
  for (const link of [...footerLinks, ...legalLinks]) {
    expect(found).toContain(`${link.label} -> ${link.href}`);
  }
  await expect(footer(page).getByRole('heading', { level: 2 })).toHaveText([
    'Contact',
    'Office',
    'Company',
    'Memberships and registrations',
  ]);
  for (const id of [shown(site.cin), shown(site.gstin)]) {
    if (id) await expect(footer(page)).toContainText(id);
  }
  // The same links on a phone.
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await links(page)).toEqual(found);
});

for (const width of [320, 390]) {
  test(`links are easy to tap and clear of the contact bar at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const look = await footer(page).evaluate((el) => {
      const rects = [...el.querySelectorAll('a')].map((link) => link.getBoundingClientRect());
      return {
        small: rects.filter((rect) => rect.height < 43.5).length,
        bottom: el.getBoundingClientRect().bottom,
        barTop: document.querySelector('.floating-fixed')?.getBoundingClientRect().top ?? 0,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    expect(look.small).toBe(0);
    expect(look.bottom).toBeLessThanOrEqual(look.barTop + 1);
    expect(look.overflow).toBeLessThanOrEqual(0);
  });
}
