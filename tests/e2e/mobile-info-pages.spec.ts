/**
 * /contact, /about and /faqs on phones (below 768px): the contact links and open form with no
 * bottom bar, the about page's sections, and the FAQ topics with one answer open at a time. Links
 * and structured data equal those at 1366; nothing overflows.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { listedPhones, shown, site, telHref } from '../../src/config/site';

const hrefs = (page: Page, selector: string) =>
  page.evaluate(
    (sel) =>
      Array.from(document.querySelectorAll<HTMLAnchorElement>(sel))
        .map((a) => a.getAttribute('href'))
        .sort(),
    selector,
  );

const jsonLd = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(
      (el) => el.textContent,
    ),
  );

const phone = { width: 390, height: 844 };

async function noOverflowAt320(page: Page) {
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
}

test.describe('phone /contact', () => {
  test.use({ viewport: phone });

  test('every number and the email are listed with working links', async ({ page }) => {
    await page.goto('/contact');
    const links = page.locator('.way-link');
    const actual = await links.evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    for (const entry of listedPhones().map((entry) => entry.phone)) {
      expect(actual).toContain(telHref(entry));
    }
    const email = shown(site.email);
    if (email) expect(actual.some((value) => value.startsWith(`mailto:${email}`))).toBe(true);
    // The two buttons on the photo call and open WhatsApp.
    if (shown(site.phones.mobile)) {
      await expect(page.locator('.hero-actions a[href^="tel:"]')).toBeVisible();
      await expect(page.locator('.hero-actions a[href^="https://wa.me/"]')).toBeVisible();
    }
    // Companies are sent to the proposal form first.
    await expect(page.locator('.ways a[href="/request-a-proposal"]')).toBeVisible();
  });

  test('there is no bottom bar and no space reserved for it', async ({ page }) => {
    await page.goto('/contact');
    await expect(page.locator('.floating-fixed')).toBeHidden();
    const padding = await page.evaluate(() => getComputedStyle(document.body).paddingBottom);
    expect(padding).toBe('0px');
  });

  test('the form is open, single-column and labelled', async ({ page }) => {
    await page.goto('/contact');
    await expect(page.locator('[data-fold-button]:visible')).toHaveCount(0);
    const fields = page.locator('#enquiry :is(input, select, textarea):visible');
    expect(await fields.count()).toBeGreaterThan(2);
    const lefts = await fields.evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().left)),
    );
    expect(new Set(lefts).size).toBe(1);
    const unlabelled = await fields.evaluateAll(
      (els) => els.filter((el) => (el as HTMLInputElement).labels?.length === 0).length,
    );
    expect(unlabelled).toBe(0);
  });

  test('the map is a drawing, not a live map', async ({ page }) => {
    await page.goto('/contact');
    expect(await page.locator('iframe').count()).toBe(0);
    await expect(page.getByRole('link', { name: /Open in Google Maps/ })).toBeVisible();
  });

  test('the same links as at 1366, and no overflow at 320', async ({ page }) => {
    await page.goto('/contact');
    const onPhone = await hrefs(page, 'main a, footer a');
    await noOverflowAt320(page);
    await page.setViewportSize({ width: 1366, height: 900 });
    expect(await hrefs(page, 'main a, footer a')).toEqual(onPhone);
  });

  test('axe finds no violations', async ({ page }) => {
    await page.goto('/contact');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test('1366 keeps the floating contact buttons', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/contact');
    await expect(page.locator('.floating-fixed')).toBeVisible();
  });
});

test.describe('phone /about', () => {
  test.use({ viewport: phone });

  test('the introduction, the team and the company details, with the bottom bar', async ({
    page,
  }) => {
    await page.goto('/about');
    await expect(page.locator('.hero-lede')).toBeVisible();
    await expect(page.locator('.floating-fixed')).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Our team' })).toBeVisible();
    const rows = page.locator('.facts-list > div');
    expect(await rows.count()).toBeGreaterThan(1);
    const lefts = await rows.evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().left)),
    );
    expect(new Set(lefts).size).toBe(1);
  });

  test('the same links as at 1366, and no overflow at 320', async ({ page }) => {
    await page.goto('/about');
    const onPhone = await hrefs(page, 'main a, footer a');
    await noOverflowAt320(page);
    await page.setViewportSize({ width: 1366, height: 900 });
    expect(await hrefs(page, 'main a, footer a')).toEqual(onPhone);
  });

  test('axe finds no violations', async ({ page }) => {
    await page.goto('/about');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe('phone /faqs', () => {
  test.use({ viewport: phone });

  test('the topic index jumps to the group', async ({ page }) => {
    await page.goto('/faqs');
    const links = page.getByRole('navigation', { name: 'FAQ topics' }).getByRole('link');
    await expect(links).toHaveCount(12);
    // Companies come first; no question counts beside the topics.
    await expect(links.first()).toHaveText('Corporate travel');
    for (const text of await links.allTextContents()) expect(text).not.toMatch(/\d/);
    const last = links.last();
    const target = (await last.getAttribute('href')) ?? '';
    await last.scrollIntoViewIfNeeded();
    await last.click();
    await page.waitForTimeout(400);
    const top = await page.locator(target).evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeLessThan(200);
  });

  test('answers are in the DOM, all closed, and one opens at a time', async ({ page }) => {
    await page.goto('/faqs');
    const questions = page.locator('.faq-list details');
    const total = await questions.count();
    expect(total).toBeGreaterThan(20);
    await expect(page.locator('.faq-list details[open]')).toHaveCount(0);
    await expect(page.locator('.faq-list .faq-answer')).toHaveCount(total);
    await questions.nth(0).locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(questions.nth(0)).toHaveAttribute('open');
    await questions.nth(1).locator('summary').focus();
    await page.keyboard.press('Space');
    await expect(questions.nth(1)).toHaveAttribute('open');
    await questions
      .nth(total - 1)
      .locator('summary')
      .click();
    await expect(questions.nth(total - 1)).toHaveAttribute('open');
    await expect(page.locator('.faq-list details[open]')).toHaveCount(1);
    const box = await questions.nth(0).locator('summary').boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  });

  test('structured data and links equal those at 1366', async ({ page }) => {
    await page.goto('/faqs');
    const data = await jsonLd(page);
    const onPhone = await hrefs(page, 'main a, footer a');
    await noOverflowAt320(page);
    await page.setViewportSize({ width: 1366, height: 900 });
    expect(await jsonLd(page)).toEqual(data);
    expect(await hrefs(page, 'main a, footer a')).toEqual(onPhone);
  });

  test('the bottom bar stays', async ({ page }) => {
    await page.goto('/faqs');
    await expect(page.locator('.floating-fixed')).toBeVisible();
  });

  test('axe finds no violations', async ({ page }) => {
    await page.goto('/faqs');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe('1366 /faqs', () => {
  test.use({ viewport: { width: 1366, height: 900 } });

  test('the groups follow the order of the topic index', async ({ page }) => {
    await page.goto('/faqs');
    const order = await page
      .locator('main section[id^="faq-"]')
      .evaluateAll((els) => els.map((el) => el.id));
    const links = await page
      .getByRole('navigation', { name: 'FAQ topics' })
      .getByRole('link')
      .evaluateAll((els) => els.map((el) => (el.getAttribute('href') ?? '').slice(1)));
    expect(order).toEqual(links);
  });
});
