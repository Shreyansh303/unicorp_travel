/**
 * The contact buttons on every page (WhatsApp, call, email, chat): a bar along the bottom on phones
 * with Proposal in the middle, round buttons in the corner from 768px. Chat is a plain new-tab link
 * and nothing is requested from Zapier by our pages.
 */
import { expect, test, type Page } from '@playwright/test';
import { mailtoHref, shown, site, telHref } from '../../src/config/site';

const bar = (page: Page) => page.locator('.floating-fixed');
const mobile = shown(site.phones.mobile);
const email = shown(site.floatingEmail);

async function linksWork(page: Page) {
  await expect(bar(page).getByRole('link', { name: /^WhatsApp/ })).toHaveAttribute(
    'href',
    /^https:\/\/wa\.me\/91/,
  );
  if (mobile) {
    await expect(bar(page).getByRole('link', { name: 'Call' })).toHaveAttribute(
      'href',
      telHref(mobile),
    );
  }
  if (email) {
    const href = await bar(page).getByRole('link', { name: 'Email' }).getAttribute('href');
    expect(href?.startsWith(`${mailtoHref(email)}?subject=`)).toBe(true);
  }
  if (site.chatbot.url) {
    const chat = bar(page).getByRole('link', { name: 'Chat (opens in a new tab)' });
    await expect(chat).toHaveAttribute('href', site.chatbot.url);
    await expect(chat).toHaveAttribute('target', '_blank');
    await expect(chat).toHaveAttribute('rel', 'noopener noreferrer');
  }
}

for (const width of [320, 375, 767]) {
  test(`a bar with five equal buttons along the bottom at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/services');
    await linksWork(page);
    await expect(bar(page).getByRole('link', { name: 'Proposal' })).toHaveAttribute(
      'href',
      '/request-a-proposal',
    );
    const look = await bar(page).evaluate((el) => {
      const box = el.getBoundingClientRect();
      const buttons = [...el.querySelectorAll('.floating-btn')].map((button) => {
        const rect = button.getBoundingClientRect();
        const text = button.querySelector('.floating-text') as HTMLElement;
        return { height: rect.height, width: rect.width, clipped: text.scrollWidth > rect.width };
      });
      return { bottom: box.bottom, left: box.left, width: box.width, buttons };
    });
    expect(look.bottom).toBe(800);
    expect(look.left).toBe(0);
    expect(look.width).toBe(width);
    expect(look.buttons).toHaveLength(site.chatbot.url ? 5 : 4);
    for (const button of look.buttons) {
      expect(button.height).toBeGreaterThanOrEqual(44);
      expect(button.width).toBeGreaterThanOrEqual(44);
      expect(button.clipped).toBe(false);
    }
  });
}

for (const width of [768, 1024, 1366, 1920]) {
  test(`round buttons beside the content, never over it, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/corporate-travel');
    await linksWork(page);
    await expect(bar(page).locator('.floating-main')).toBeHidden();
    const buttons = bar(page).locator('.floating-btn:visible');
    const left = await buttons.evaluateAll((els) =>
      Math.min(...els.map((el) => el.getBoundingClientRect().left)),
    );
    // The right edge of the page's text column.
    const content = await page.locator('#proposal .wrap').evaluate((el) => {
      const style = getComputedStyle(el);
      return el.getBoundingClientRect().right - parseFloat(style.paddingRight);
    });
    expect(left).toBeGreaterThanOrEqual(content);
    // The label shows on keyboard focus.
    const call = bar(page).getByRole('link', { name: 'Call' });
    await expect(call.locator('.floating-text')).toHaveCSS('opacity', '0');
    await call.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(call.locator('.floating-text')).toHaveCSS('opacity', '1');
  });
}

test('no page requests anything from Zapier, and no chat script or dialog is on it', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (/zapier/i.test(new URL(request.url()).hostname)) requests.push(request.url());
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(requests).toEqual([]);
  await expect(page.locator('script[src*="zapier"]')).toHaveCount(0);
});

test('the privacy page mentions the chat only when there is one', async ({ page }) => {
  await page.goto('/privacy');
  await expect(page.locator('#chat')).toHaveCount(site.chatbot.url ? 1 : 0);
  if (site.chatbot.url) await expect(page.getByText(/page run by Zapier/)).toBeVisible();
});

test('/chatbot-knowledge.txt has real facts and no demo wording', async ({ request }) => {
  const response = await request.get('/chatbot-knowledge.txt');
  expect(response.ok()).toBe(true);
  const text = await response.text();
  expect(text).toContain(site.phones.mobile.value.display);
  expect(text).toContain('Noida');
  expect(text).toContain('/holidays/plan-my-trip');
  expect(text).not.toMatch(/\bdemo\b/i);
  expect(text.length).toBeLessThanOrEqual(8000);
});
