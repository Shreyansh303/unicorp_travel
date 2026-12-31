/**
 * The "Request a proposal" form on Home, Corporate travel and its own page: the approved error
 * messages, overseas phone numbers, and a hand-off that never claims the request was received.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { shown, site } from '../../src/config/site';
import { proposalCopy, proposalServices } from '../../src/lib/proposal';
import { mailtoParts, tabTo, whatsappText } from '../keyboard';

const paths = ['/', '/corporate-travel', '/request-a-proposal'];
const form = (page: Page) => page.locator('#proposal-form');
const send = (page: Page) => form(page).getByRole('button', { name: 'Request a proposal' });
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).withTags(tags).analyze()).violations.map((v) => v.id);

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.locator('#proposal-form[data-bound]').waitFor({ state: 'attached' });
}

for (const path of paths) {
  test(`asks for what is missing, then prepares the request, on ${path}`, async ({ page }) => {
    await open(page, path);
    await expect(page.locator('[data-enquiry]')).toHaveCount(1);
    await send(page).click();
    const summary = form(page).locator('[data-error-summary]');
    await expect(summary).toBeFocused();
    for (const message of Object.values(proposalCopy.errors)) {
      await expect(summary).toContainText(message);
    }

    await page.locator('#proposal-company').fill('Example Systems Pvt Ltd');
    await page.locator('#proposal-name').fill('Rohan Mehta');
    await page.locator('#proposal-email').fill('rohan@example.com');
    await page.locator('#proposal-phone').fill('+44 20 7946 0958');
    await form(page).getByLabel('Flights').check();
    await form(page).getByLabel('Hotels').check();
    await page.locator('#proposal-message').fill('About 20 trips a month, mostly Mumbai.');
    await send(page).click();

    const success = page.locator('#proposal-success');
    await expect(success.locator('[data-success-title]')).toBeFocused();
    // Nothing has been sent yet, and the page says so.
    await expect(success).toContainText('Nothing has been sent yet');
    await expect(success).not.toContainText(/received/i);
    const text = whatsappText(
      await success.locator('[data-handoff="whatsapp"]').getAttribute('href'),
    );
    expect(text).toContain('I would like to request a corporate travel proposal for my company.');
    expect(text).toContain('Company: Example Systems Pvt Ltd');
    expect(text).toContain('Services required: Flights, Hotels');
    expect(text).toContain('About 20 trips a month, mostly Mumbai.');
    expect(text).toContain(`Sent from: ${path}`);
    const mail = mailtoParts(await success.locator('[data-handoff="email"]').getAttribute('href'));
    expect(mail.to).toBe(shown(site.email));
    expect(mail.subject).toBe('Corporate travel proposal request: Rohan Mehta');
  });
}

test('rejects a short phone number and a bad email with the approved words', async ({ page }) => {
  await open(page, '/request-a-proposal');
  await page.locator('#proposal-email').fill('rohan@example');
  await page.locator('#proposal-phone').fill('98916');
  await send(page).click();
  await expect(page.locator('#proposal-email-error')).toContainText(proposalCopy.errors.email);
  await expect(page.locator('#proposal-phone-error')).toContainText(proposalCopy.errors.phone);
});

test('lists the nine services as labelled checkboxes, usable by keyboard', async ({ page }) => {
  await open(page, '/request-a-proposal');
  const group = form(page).getByRole('group', { name: 'Services required' });
  await expect(group.getByRole('checkbox')).toHaveCount(proposalServices.length);
  await tabTo(page, '#proposal-services-0');
  await page.keyboard.press('Space');
  await expect(group.getByLabel(proposalServices[0])).toBeChecked();
});

for (const width of [375, 1366]) {
  test(`has no axe violations with errors and when done at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/request-a-proposal');
    await send(page).click();
    await expect(form(page).locator('[data-error-summary]')).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    expect(await violations(page)).toEqual([]);
    await page.locator('#proposal-company').fill('Example Systems');
    await page.locator('#proposal-name').fill('Rohan Mehta');
    await page.locator('#proposal-email').fill('rohan@example.com');
    await page.locator('#proposal-phone').fill('9891677321');
    await form(page).getByLabel('Flights').check();
    await send(page).click();
    await expect(page.locator('#proposal-success')).toBeVisible();
    expect(await violations(page)).toEqual([]);
  });
}
