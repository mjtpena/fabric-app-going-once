import { expect, test } from '@playwright/test';
import { openApp } from '@x10/shared/e2e';

const ORGANISER = 'demo-admin';
const BIDDER = 'demo-bidder';
const DONOR = 'demo-donor';

test.describe('Going Once E2E & Acceptance Criteria', () => {
  test('smoke: loads salon wall centrepiece with no console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await openApp(page, '/', ORGANISER);
    await expect(page.getByTestId('salon-stage')).toBeVisible();
    await expect(page.getByTestId('match-meter')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('AC5: match meter on salon wall agrees with list view total', async ({ page }) => {
    await openApp(page, '/', ORGANISER);
    const stageTotal = (await page.getByTestId('match-meter-total').textContent())?.trim();
    await page.getByRole('radio', { name: 'List' }).click();
    const listTotal = (await page.getByTestId('list-match-total').textContent())?.trim();
    expect(listTotal).toBe(stageTotal);
  });

  test('centrepiece: lens switch and Today item focus', async ({ page }, info) => {
    await openApp(page, '/', BIDDER);
    await page.getByRole('radiogroup', { name: 'Lens' }).getByRole('radio', { name: 'Time to close' }).click();
    if (info.project.name === 'phone') {
      await page.getByRole('button', { name: /^Today/ }).click();
    }
    await page.getByRole('button', { name: /closing within 30m/ }).click();
    await expect(page.getByTestId('salon-stage')).toBeVisible();
  });

  test('AC3 UI: donor cannot bid on their own lot', async ({ page }) => {
    await openApp(page, '/paddle', DONOR);
    const select = page.getByLabel('Select lot');
    const optVal = await select
      .locator('option', { hasText: 'Roastery Cupping for Four' })
      .getAttribute('value');
    await select.selectOption(optVal!);
    await page.getByRole('button', { name: /Place bid/i }).click();
    await expect(page.getByText(/donors cannot bid on their own donated lot/i)).toBeVisible();
  });

  test('AC1/AC3 UI: bidder can place valid prefilled bid and cannot outbid themselves', async ({ page }) => {
    await openApp(page, '/paddle', BIDDER);
    const select = page.getByLabel('Select lot');
    const optVal = await select
      .locator('option', { hasText: 'Roastery Cupping for Four' })
      .getAttribute('value');
    await select.selectOption(optVal!);
    await page.getByRole('button', { name: /Place bid/i }).click();
    await expect(page.getByText(/Bid recorded/i)).toBeVisible();
    // Second bid on same lot by same bidder is blocked
    await page.getByRole('button', { name: /Place bid/i }).click();
    await expect(page.getByText(/cannot outbid yourself/i)).toBeVisible();
  });
});
