/**
 * One page of each kind at the sizes between the main breakpoints: small and large phones, phones
 * held sideways, tablets, small laptops and very large screens.
 */
import { expect, test } from '@playwright/test';

const pages = [
  '/',
  '/corporate-travel',
  '/services',
  '/services/car-coach',
  '/about',
  '/contact',
  '/holidays',
  '/holidays/europe-paris-switzerland-rome',
  '/request-a-proposal',
];

const sizes = [
  [320, 640],
  [430, 932],
  [600, 960],
  [667, 375],
  [844, 390],
  [820, 1180],
  [1024, 768],
  [1280, 720],
  [2560, 1440],
  [3840, 2160],
] as const;

for (const [width, height] of sizes) {
  test(`${width}x${height}: nothing scrolls sideways and email addresses stay on one line`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const path of pages) {
      await page.goto(path);
      const found = await page.evaluate(() => {
        // Lines of text only: an icon in the link has its own top edge.
        const lines = (element: Element) => {
          const tops = new Set<number>();
          const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
          while (texts.nextNode()) {
            if (!texts.currentNode.textContent?.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(texts.currentNode);
            for (const rect of range.getClientRects()) tops.add(Math.round(rect.top));
          }
          return tops.size;
        };
        return {
          sideways: document.documentElement.scrollWidth - window.innerWidth,
          broken: [
            ...document.querySelectorAll('main a[href^="mailto:"], footer a[href^="mailto:"]'),
          ]
            .filter((link) => /^\S+@\S+$/.test(link.textContent.trim()) && lines(link) > 1)
            .map((link) => link.textContent.trim()),
        };
      });
      expect(found.sideways, path).toBeLessThanOrEqual(0);
      expect(found.broken, path).toEqual([]);
    }
  });
}

for (const [width, height] of [
  [667, 375],
  [740, 360],
  [844, 390],
  [932, 430],
] as const) {
  test(`${width}x${height}: a phone held sideways shows the heading and the buttons at once`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const path of ['/', '/corporate-travel', '/services', '/holidays', '/contact']) {
      await page.goto(path);
      const bar = page.locator('.floating-fixed');
      const barBox = width < 768 && (await bar.isVisible()) ? await bar.boundingBox() : null;
      const limit = barBox?.y ?? height;
      for (const part of [page.locator('.hero h1'), page.locator('.hero-actions .btn').first()]) {
        const box = await part.boundingBox();
        expect(box, path).not.toBeNull();
        expect((box?.y ?? 0) + (box?.height ?? 0), path).toBeLessThanOrEqual(limit + 1);
      }
    }
  });
}

for (const [width, height] of [
  [390, 844],
  [430, 932],
  [600, 960],
  [768, 1024],
  [1024, 1366],
  [1366, 1024],
  [1440, 1200],
  [1920, 1087],
  [2560, 1440],
  [3840, 2160],
] as const) {
  test(`${width}x${height}: the first photo section reaches the bottom of the screen`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const path of [...pages, '/privacy']) {
      await page.goto(path);
      const gap = await page.evaluate(() => {
        const bar = document.querySelector('.floating-fixed');
        const bottom =
          bar && window.innerWidth < 768 ? bar.getBoundingClientRect().top : window.innerHeight;
        return bottom - (document.querySelector('.hero')?.getBoundingClientRect().bottom ?? 0);
      });
      expect(gap, path).toBeLessThan(1);
    }
  });
}
