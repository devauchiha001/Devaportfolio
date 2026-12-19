import { expect, test } from '@playwright/test';

const home = '/Devaportfolio/';

test('nine chapters preserve normal navigation and the text-only experience', async ({ page }) => {
  await page.goto(home);
  await expect(page.locator('[data-twin-chapter]')).toHaveCount(9);
  const anchors = await page.locator('[data-twin-chapter]').evaluateAll(elements =>
    elements.map(element => element.id).filter(Boolean));
  expect(new Set(anchors).size).toBe(9);
  await expect(page.locator('.pin-spacer')).toHaveCount(0);
  const destination = anchors[anchors.length - 1];
  await page.goto(home + '#' + destination);
  await expect(page.locator('#' + destination)).toBeInViewport();
  await expect(page.locator('h1')).toHaveCount(1);
});

test('silent default, keyboard control, and missing-asset fallback', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(home);
  const host = page.locator('[data-digital-twin]');
  await expect(host).toHaveAttribute('data-asset-state', 'missing');
  await expect(host).not.toHaveAttribute('data-narrating', 'true');
  const skip = page.locator('[data-twin-skip]');
  await skip.focus();
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(host).toHaveAttribute('data-skipped', 'true');
  await expect(page.locator('main')).toContainText('CareerForge AI');
  expect(errors).toEqual([]);
});

test('homepage has no horizontal overflow at the complete viewport matrix', async ({ page }) => {
  await page.goto(home);
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(async () => page.evaluate(() =>
      document.documentElement.scrollWidth - window.innerWidth),
      { message: 'Overflow at ' + width + 'px' }).toBeLessThanOrEqual(0);
  }
});

test('opt-in narration updates subtitles and cancels previous chapter speech', async ({ page }) => {
  // Synthetic speech engine for portable CI: verifies UI and coordination, not acoustic output.
  await page.addInitScript(() => {
    type MockUtterance = { text: string; onstart?: () => void };
    const metrics = { starts: 0, active: 0, maxActive: 0 };
    Object.defineProperty(window, 'twinSpeechMetrics', { value: metrics });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true, value: class { constructor(public text: string) {} },
    });
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true, value: {
        speak(utterance: MockUtterance) {
          metrics.starts++;
          metrics.active++;
          metrics.maxActive = Math.max(metrics.maxActive, metrics.active);
          utterance.onstart?.();
        },
        cancel() { metrics.active = 0; },
      },
    });
  });
  await page.goto(home);
  const host = page.locator('[data-digital-twin]');
  const caption = page.locator('[data-twin-caption]');
  await expect(caption).toBeHidden();
  await page.locator('[data-twin-enable]').click();
  await expect(caption).toBeVisible();
  await expect(host).toHaveAttribute('data-narrating', 'true');
  await page.locator('[data-twin-pause]').click();
  await expect(host).toHaveAttribute('data-paused', 'true');
  await expect(host).toHaveAttribute('data-narrating', 'false');
  await page.locator('[data-twin-pause]').click();
  await expect(host).toHaveAttribute('data-narrating', 'true');

  await page.evaluate(() => {
    const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    jump('about');
    jump('contact');
    jump('experience');
  });
  await expect(host).toHaveAttribute('data-chapter', 'experience');
  await expect(page.locator('.twin-controls')).toHaveAttribute('data-floating', '');
  await expect(host).toHaveAttribute('data-narrating', 'true');
  expect(await page.evaluate(() =>
    (window as unknown as { twinSpeechMetrics: { maxActive: number } }).twinSpeechMetrics.maxActive
  )).toBe(1);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(host).toHaveAttribute('data-chapter', 'intro');
  await page.locator('[data-twin-mute]').click();
  await expect(caption).toBeHidden();
  await page.locator('[data-twin-mute]').click();
  await page.locator('[data-twin-replay]').click();
  await expect(host).toHaveAttribute('data-narrating', 'true');
});
