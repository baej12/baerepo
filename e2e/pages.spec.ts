import { expect, test, type Locator } from '@playwright/test';

// toBeVisible passes for text covered by another layer, so check that hiding it changes the pixels.
const isPainted = async (locator: Locator) => {
  const clip = (await locator.boundingBox())!;
  const capture = (style?: string) => locator.page().screenshot({ clip, animations: 'disabled', style });
  const hideHeadings = 'h1, h2 { visibility: hidden !important; }';

  const before = await capture(hideHeadings);
  const shown = await capture();
  const after = await capture(hideHeadings);
  // Matching before and after shots rule out a difference caused by something else moving.
  return before.equals(after) && !shown.equals(before);
};

const pages = [
  { path: '/', heading: 'Jung Hwan Bae' },
  { path: '/history', heading: 'World Map' },
];

for (const { path, heading } of pages) {
  test(`${path} is visible and has no console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    // Includes anything blocked by the Content-Security-Policy.
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    await page.goto(path);
    const title = page.getByRole('heading', { name: heading });
    await expect(title).toBeVisible();

    await expect(page.locator('.route-loading')).toHaveCount(0);
    await expect.poll(() => isPainted(title)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('home links to the work history map and back', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) {
    await page.getByRole('button', { name: 'Open sections navigation' }).click();
    await page.getByRole('link', { name: 'History', exact: true }).click();
  } else {
    await page.getByRole('link', { name: /history/i }).first().click();
  }
  await expect(page.getByRole('heading', { name: 'World Map' })).toBeVisible();
  await page.getByRole('link', { name: 'Home' }).click();
  await expect(page.getByRole('heading', { name: 'Jung Hwan Bae' })).toBeVisible();
});
