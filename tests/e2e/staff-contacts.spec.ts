/**
 * Staff: every desk with its people on /contact, everyone once on /about, the visa desk also on the
 * visa service page. Nothing in the header, footer or other pages.
 */
import { expect, test } from '@playwright/test';
import {
  desksFor,
  mailtoHref,
  site,
  staffDesks,
  teamMembers,
  telHref,
} from '../../src/config/site';
import { allRoutes } from '../routes';

const allDesks = staffDesks();
const team = teamMembers();
const visaDesks = desksFor('visa-passport');
const visaPath = '/services/visa-passport';
const visaPages = [visaPath, '/contact', '/about'];

test('the facts list the right desks for each page', () => {
  expect(allDesks.map((desk) => desk.id).sort()).toEqual([
    'accounts',
    'domestic',
    'international',
    'management',
    'visa',
  ]);
  expect(visaDesks.map((desk) => desk.id)).toEqual(['visa']);
});

test('the team list has everyone on a desk, each once', () => {
  const names = allDesks.flatMap((desk) => desk.people.map((person) => person.name));
  expect(team.map((person) => person.name)).toEqual([...new Set(names)]);
});

for (const viewport of [
  { width: 375, height: 800 },
  { width: 768, height: 900 },
  { width: 1366, height: 800 },
]) {
  test.describe(`at ${viewport.width}px`, () => {
    test.use({ viewport });

    test('/contact shows every desk with tel and mailto links', async ({ page }) => {
      await page.goto('/contact');
      await expect(
        page.getByRole('heading', { level: 2, name: 'Department contacts' }),
      ).toBeVisible();
      for (const desk of allDesks) {
        const block = page.locator(`[data-desk="${desk.id}"]`);
        await expect(block.getByRole('heading', { name: desk.name })).toBeVisible();
        for (const person of desk.people) {
          const item = block.locator('li', { hasText: person.name });
          await expect(item.locator(`a[href="${telHref(person.phone)}"]`)).toBeVisible();
          await expect(item.locator(`a[href="${mailtoHref(person.email)}"]`)).toBeVisible();
        }
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
    });

    test('/about shows everyone once, with what they handle and tel and mailto links', async ({
      page,
    }) => {
      await page.goto('/about');
      await expect(page.getByRole('heading', { level: 2, name: 'Our team' })).toBeVisible();
      await expect(page.locator('[data-person]')).toHaveCount(team.length);
      for (const person of team) {
        const item = page.locator(`[data-person="${person.name}"]`);
        await expect(item.getByRole('heading', { name: person.name })).toBeVisible();
        for (const line of [person.title, person.handles]) {
          if (line) await expect(item.getByText(line, { exact: true })).toBeVisible();
        }
        await expect(item.locator(`a[href="${telHref(person.phone)}"]`)).toBeVisible();
        await expect(item.locator(`a[href="${mailtoHref(person.email)}"]`)).toBeVisible();
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
    });

    test('the visa service page shows the visa desk', async ({ page }) => {
      await page.goto(visaPath);
      await expect(page.getByRole('heading', { name: 'Visa desk' })).toBeVisible();
      const block = page.locator('[data-desk="visa"]');
      for (const person of visaDesks.flatMap((desk) => desk.people)) {
        const item = block.locator('li', { hasText: person.name });
        await expect(item.locator(`a[href="${telHref(person.phone)}"]`)).toBeVisible();
        await expect(item.locator(`a[href="${mailtoHref(person.email)}"]`)).toBeVisible();
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
    });
  });
}

test('the visa desk appears on no other page, and staff are not in the header or footer', async ({
  page,
}) => {
  const visaOnly = visaDesks.flatMap((desk) => desk.people.map((person) => person.phone.e164));
  for (const path of allRoutes) {
    await page.goto(path);
    if (!visaPages.includes(path)) {
      await expect(page.locator('[data-desk="visa"]')).toHaveCount(0);
      for (const e164 of visaOnly) {
        // Shared numbers (such as the approved domestic mobile) may appear elsewhere; the visa
        // staff numbers are their own.
        const approved = [
          site.phones.mobile.value.e164,
          site.phones.secondMobile.value.e164,
          site.phones.thirdMobile.value.e164,
        ];
        if (approved.includes(e164)) continue;
        await expect(page.locator(`a[href="tel:${e164}"]`)).toHaveCount(0);
      }
      await expect(page.locator('a[href="mailto:visa@unicorptravel.com"]')).toHaveCount(0);
    }
    for (const region of ['header', 'footer']) {
      await expect(page.locator(`${region} a[href="mailto:sharad@unicorptravel.com"]`)).toHaveCount(
        0,
      );
      await expect(
        page.locator(`${region} a[href="mailto:domestic@unicorptravel.com"]`),
      ).toHaveCount(0);
    }
  }
});

test('the legal name is shown as verified and the new service items are listed', () => {
  expect(site.legalName.status).toBe('verified');
  const items = site.services.flatMap((group) => group.items);
  const names = items.map((item) => item.name);
  expect(names).toContain('Meet and assist at Delhi Airport');
  expect(names).toContain('Air ticketing, domestic and international');
  expect(items.find((item) => item.id === 'support-24x7')?.status).toBe('verified');
});
