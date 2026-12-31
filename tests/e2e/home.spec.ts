/**
 * Home: a corporate first screen, the approved sections in order, links that lead somewhere, and
 * no sideways scroll at any width.
 */
import { expect, test } from '@playwright/test';
import { keyContacts, telHref, mailtoHref } from '../../src/config/site';
import { allRoutes } from '../routes';

test('the first screen is about corporate travel and its photo loads first', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Corporate travel management under one roof');
  const hero = page.locator('main > section').first();
  const photo = hero.locator('img');
  await expect(photo).toHaveCount(1);
  await expect(photo).toHaveAttribute('loading', 'eager');
  await expect(photo).toHaveAttribute('fetchpriority', 'high');
  await expect(hero.getByRole('link', { name: 'Request a proposal' })).toHaveAttribute(
    'href',
    '#proposal',
  );
  await expect(hero.getByRole('link', { name: 'See our holidays' })).toHaveAttribute(
    'href',
    '/holidays',
  );
  // The office city belongs with the address, not in the headline area (client request).
  await expect(hero).not.toContainText('Noida');
});

test('the sections follow the approved order', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main h2')).toHaveText([
    'Our clients',
    'Corporate travel services',
    'How we work',
    'What we provide',
    'Meetings, incentives, conferences and events',
    'Your points of contact',
    'Frequently asked questions',
    'Request a proposal',
  ]);
});

test('every link on Home leads to a page or a section that exists', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page
    .locator('a[href^="/"], a[href^="#"]')
    .evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute('href') ?? ''))]);
  expect(hrefs.length).toBeGreaterThan(15);
  for (const href of hrefs) {
    const [path, id] = href.split('#');
    if (path) expect(allRoutes, href).toContain(path);
    if (id) {
      if (path && path !== '/') await page.goto(path);
      await expect(page.locator(`[id="${id}"]`), href).toHaveCount(1);
      if (path && path !== '/') await page.goto('/');
    }
  }
});

test('the points of contact call and email the right people', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('#contacts');
  for (const person of keyContacts()) {
    await expect(cards).toContainText(person.name);
    await expect(cards.locator(`a[href="${telHref(person.phone)}"]`).first()).toBeAttached();
    await expect(cards.locator(`a[href^="${mailtoHref(person.email)}"]`).first()).toBeAttached();
  }
});

for (const width of [320, 375, 768, 1024, 1366, 1920, 2560]) {
  test(`no page type scrolls sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      '/',
      '/corporate-travel',
      '/request-a-proposal',
      '/services',
      '/services/car-coach',
      '/services/mice',
      '/about',
      '/contact',
      '/faqs',
      '/holidays',
      '/holidays/plan-my-trip',
      '/holidays/europe-paris-switzerland-rome',
      '/privacy',
      '/no-such-page',
    ]) {
      await page.goto(path);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
        path,
      ).toBeLessThanOrEqual(0);
    }
  });
}

for (const [width, height] of [
  [375, 667],
  [390, 844],
  [1366, 768],
] as const) {
  for (const path of ['/', '/corporate-travel', '/services', '/services/mice', '/about']) {
    test(`the proposal button is on the first screen of ${path} at ${width}x${height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      const button = page
        .locator('main > section')
        .first()
        .getByRole('link', { name: 'Request a proposal' });
      const box = await button.boundingBox();
      const bar = await page.locator('.floating-main .floating-icon').boundingBox();
      const limit = width < 768 ? (bar?.y ?? height) : height;
      expect((box?.y ?? height) + (box?.height ?? 0)).toBeLessThanOrEqual(limit);
    });
  }
}
