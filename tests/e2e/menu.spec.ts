/**
 * The header: sticky, one row, and a menu where the links no longer fit. On phones the menu fills
 * the screen and the page behind it is inert; on tablets it is a panel. It works without scripts.
 */
import { expect, test, type Page } from '@playwright/test';
import { mainNav } from '../../src/lib/nav';
import { routes } from '../../src/lib/routes';

const header = (page: Page) => page.locator('header.site-header');
const menu = (page: Page) => header(page).locator('details[data-menu]');
const toggle = (page: Page) => menu(page).locator('summary');
const panel = (page: Page) => menu(page).getByRole('navigation');

async function lists(page: Page) {
  for (const item of mainNav) {
    await expect(panel(page).getByRole('link', { name: item.label, exact: true })).toHaveAttribute(
      'href',
      item.href,
    );
  }
  await expect(panel(page).getByRole('link')).toHaveCount(mainNav.length + 1);
  await expect(panel(page).getByRole('link', { name: 'Request a proposal' })).toHaveAttribute(
    'href',
    routes.proposal,
  );
}

test.describe('phone menu at 375x667', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('opens full screen, lists the pages, and Escape returns focus', async ({ page }) => {
    await page.goto('/holidays');
    await toggle(page).focus();
    await page.keyboard.press('Enter');
    await expect(panel(page)).toBeVisible();
    await lists(page);
    await expect(panel(page).getByRole('link', { name: 'Holidays', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const box = await panel(page).boundingBox();
    expect(box?.width).toBe(375);
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeGreaterThanOrEqual(666);

    // The page behind is inert and does not scroll.
    await expect(page.locator('#main')).toHaveJSProperty('inert', true);
    await expect(page.locator('footer.site-footer')).toHaveJSProperty('inert', true);
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');

    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    await expect(toggle(page)).toBeFocused();
    await expect(page.locator('#main')).toHaveJSProperty('inert', false);
  });

  test('a link closes the menu and opens its page', async ({ page }) => {
    await page.goto('/');
    await toggle(page).click();
    await panel(page).getByRole('link', { name: 'About', exact: true }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('#main')).toHaveJSProperty('inert', false);
  });

  test('works without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 375, height: 667 },
    });
    const plain = await context.newPage();
    await plain.goto('/');
    await toggle(plain).click();
    await lists(plain);
    await context.close();
  });
});

test('at 800px the menu is a panel that a click outside closes', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto('/');
  await expect(
    header(page).locator('.header-cta').filter({ hasText: 'Request a proposal' }),
  ).toBeVisible();
  await toggle(page).click();
  await lists(page);
  await expect(page.locator('#main')).toHaveJSProperty('inert', false);
  await page.mouse.click(100, 700);
  await expect(panel(page)).toBeHidden();
});

for (const width of [1100, 1215, 1280, 1366, 1920]) {
  test(`every page link fits on one row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/corporate-travel');
    await expect(toggle(page)).toBeHidden();
    const nav = header(page).getByRole('navigation', { name: 'Main', exact: true });
    await expect(nav.getByRole('link')).toHaveText(mainNav.map((item) => item.label));
    await expect(nav.locator('[aria-current="page"]')).toHaveText('Corporate travel');
    const look = await header(page).evaluate((el) => {
      const row = el.querySelector('.header-row') as HTMLElement;
      const cta = el.querySelector('.header-cta') as HTMLElement;
      const list = el.querySelector('.nav-list') as HTMLElement;
      const logo = el.querySelector('.wordmark') as HTMLElement;
      const tops = [...list.children].map((item) => item.getBoundingClientRect().top);
      return {
        rows: new Set(tops).size,
        gapLeft: list.getBoundingClientRect().left - logo.getBoundingClientRect().right,
        gapRight: cta.getBoundingClientRect().left - list.getBoundingClientRect().right,
        overflow: row.scrollWidth - row.clientWidth,
      };
    });
    expect(look.rows).toBe(1);
    expect(look.gapLeft).toBeGreaterThan(8);
    expect(look.gapRight).toBeGreaterThan(8);
    expect(look.overflow).toBeLessThanOrEqual(0);
  });
}

for (const width of [375, 1366]) {
  test(`the header stays at the top, and headings land below it, at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/#how-we-work');
    const box = await header(page).boundingBox();
    expect(box?.y).toBe(0);
    const heading = await page.locator('#how-we-work h2').boundingBox();
    expect(heading?.y ?? 0).toBeGreaterThanOrEqual(box?.height ?? 0);
  });
}
