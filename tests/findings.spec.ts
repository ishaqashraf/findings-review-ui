import { expect, test } from '@playwright/test';

test.describe('review run', () => {
  test('summarises findings in severity order with merge impact', async ({ page }) => {
    await page.goto('/#/');
    const rows = page.getByRole('region', { name: '3 findings', exact: true }).getByRole('listitem');
    await expect(rows).toHaveCount(3);
    await expect(rows.nth(0)).toContainText('High');
    await expect(rows.nth(2)).toContainText('Medium');
    await expect(page.getByText('2 to fix before merge')).toBeVisible();
  });

  test('shows the code once, with a marker on each faulty line', async ({ page }) => {
    await page.goto('/#/');
    await expect(page.getByRole('region', { name: 'Code from index.html' })).toHaveCount(1);
    for (const line of [689, 691, 692]) {
      await expect(page.locator(`[data-line="${line}"][data-fault]`)).toBeAttached();
    }
  });

  test('severity is announced as an ordered level, not colour alone', async ({ page }) => {
    await page.goto('/#/');
    await expect(page.getByLabel('Severity High, 3 of 4: Fix before merge').first()).toBeVisible();
  });

  test('a clean run still says what was covered', async ({ page }) => {
    await page.goto('/#/?state=empty');
    await expect(page.getByRole('heading', { name: 'No findings' })).toBeVisible();
    await expect(page.getByText(/Reviewed 1 file and 13 changed lines/)).toBeVisible();
    await expect(page.getByText('Environment not checked')).toBeVisible();
  });

  test('a failed load explains itself and offers retry', async ({ page }) => {
    await page.goto('/#/?state=error');
    await expect(page.getByRole('alert')).toContainText("Couldn't load this review run");
    await expect(page.getByRole('button', { name: 'Try again' })).toBeEnabled();
  });

  test('page never scrolls sideways', async ({ page }) => {
    await page.goto('/#/');
    await expect(page.getByText('2 to fix before merge')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('finding detail', () => {
  test('the faulty line is visible without expanding anything', async ({ page }) => {
    await page.goto('/#/findings/missing-artist');
    const fault = page.locator('[data-line="691"][data-fault]');
    await expect(fault).toBeInViewport();
    await expect(fault).toContainText('act.day');
  });

  test('j and k move between findings', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard shortcuts are a desktop affordance');
    await page.goto('/#/findings/missing-artist');
    await expect(page.getByText('Finding 1 of 3')).toBeVisible();
    await page.keyboard.press('j');
    await expect(page).toHaveURL(/findings\/bad-encoding/);
    await expect(page.getByText('Finding 2 of 3')).toBeVisible();
    await page.keyboard.press('k');
    await expect(page).toHaveURL(/findings\/missing-artist/);
  });

  test('triage choice updates status; accept risk asks for a reason', async ({ page }) => {
    await page.goto('/#/findings/raw-html');
    await expect(page.getByTestId('status')).toHaveText('Status: Open');
    await page.getByRole('radio', { name: /Accept risk/ }).check();
    await expect(page.getByTestId('status')).toHaveText('Status: Accept risk');
    await expect(page.getByLabel('Why accept this risk?')).toBeVisible();
  });

  test('the reply box says it posts publicly', async ({ page }) => {
    await page.goto('/#/findings/raw-html');
    await expect(page.getByText('Posts publicly on GitHub as @ishaqashraf.')).toBeVisible();
    await expect(page.getByLabel('Reply on PR #2')).toBeVisible();
  });

  test('typing j in the reply box does not navigate away', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard shortcuts are a desktop affordance');
    await page.goto('/#/findings/missing-artist');
    await page.getByLabel('Reply on PR #2').fill('just checking');
    await page.getByLabel('Reply on PR #2').press('j');
    await expect(page).toHaveURL(/findings\/missing-artist/);
  });

  test('unknown finding shows a way back', async ({ page }) => {
    await page.goto('/#/findings/nope');
    await expect(page.getByRole('heading', { name: 'Finding not found' })).toBeVisible();
    await page.getByRole('link', { name: 'Back to Run 1' }).click();
    await expect(page.getByText('2 to fix before merge')).toBeVisible();
  });
});
