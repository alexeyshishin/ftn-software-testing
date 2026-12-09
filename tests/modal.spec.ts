import { expect, test } from '@playwright/test';
import { openPlayground, widget } from './support/playground';

test.beforeEach(async ({ page }) => {
  await openPlayground(page);
});

test('dialog starts closed with no decision', async ({ page }) => {
  const modal = widget(page, 'modal');
  await expect(modal.getByTestId('modal-dialog')).toBeHidden();
  await expect(modal.getByTestId('modal-dialog')).toHaveJSProperty('open', false);
  await expect(modal.getByTestId('modal-confirm')).toBeHidden();
  await expect(modal.getByTestId('modal-cancel')).toBeHidden();
  await expect(modal.getByTestId('modal-result')).toHaveText('No decision');
});

test('open button shows the dialog with its buttons', async ({ page }) => {
  const modal = widget(page, 'modal');
  await modal.getByTestId('modal-open').click();
  await expect(modal.getByTestId('modal-dialog')).toBeVisible();
  await expect(modal.getByTestId('modal-dialog')).toHaveJSProperty('open', true);
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(modal.getByTestId('modal-confirm')).toBeVisible();
  await expect(modal.getByTestId('modal-cancel')).toBeVisible();
  await expect(modal.getByTestId('modal-result')).toHaveText('No decision');
});

test('confirm closes the dialog and reports Confirmed', async ({ page }) => {
  const modal = widget(page, 'modal');
  await modal.getByTestId('modal-open').click();
  await modal.getByTestId('modal-confirm').click();
  await expect(modal.getByTestId('modal-dialog')).toBeHidden();
  await expect(modal.getByTestId('modal-result')).toHaveText('Confirmed');
});

test('cancel closes the dialog and reports Cancelled', async ({ page }) => {
  const modal = widget(page, 'modal');
  await modal.getByTestId('modal-open').click();
  await modal.getByTestId('modal-cancel').click();
  await expect(modal.getByTestId('modal-dialog')).toBeHidden();
  await expect(modal.getByTestId('modal-result')).toHaveText('Cancelled');
});

test('Escape closes the dialog and reports Cancelled', async ({ page }) => {
  const modal = widget(page, 'modal');
  await modal.getByTestId('modal-open').click();
  await expect(modal.getByTestId('modal-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(modal.getByTestId('modal-dialog')).toBeHidden();
  await expect(modal.getByTestId('modal-result')).toHaveText('Cancelled');
});

test('Escape after a confirmed decision reports Cancelled, not the stale Confirmed', async ({ page }) => {
  const modal = widget(page, 'modal');
  await modal.getByTestId('modal-open').click();
  await modal.getByTestId('modal-confirm').click();
  await expect(modal.getByTestId('modal-result')).toHaveText('Confirmed');

  await modal.getByTestId('modal-open').click();
  await expect(modal.getByTestId('modal-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(modal.getByTestId('modal-dialog')).toBeHidden();
  await expect(modal.getByTestId('modal-result')).toHaveText('Cancelled');
});

test('reopening the dialog clears the previous decision value', async ({ page }) => {
  const modal = widget(page, 'modal');
  await modal.getByTestId('modal-open').click();
  await modal.getByTestId('modal-confirm').click();
  await expect(modal.getByTestId('modal-dialog')).toHaveJSProperty('returnValue', 'confirm');

  await modal.getByTestId('modal-open').click();
  await expect(modal.getByTestId('modal-dialog')).toBeVisible();
  await expect(modal.getByTestId('modal-dialog')).toHaveJSProperty('returnValue', '');
});

test('the latest decision replaces the previous one', async ({ page }) => {
  const modal = widget(page, 'modal');
  await modal.getByTestId('modal-open').click();
  await modal.getByTestId('modal-confirm').click();
  await expect(modal.getByTestId('modal-result')).toHaveText('Confirmed');

  await modal.getByTestId('modal-open').click();
  await modal.getByTestId('modal-cancel').click();
  await expect(modal.getByTestId('modal-result')).toHaveText('Cancelled');

  await modal.getByTestId('modal-open').click();
  await modal.getByTestId('modal-confirm').click();
  await expect(modal.getByTestId('modal-result')).toHaveText('Confirmed');
});
