import { expect, test } from '@playwright/test';
import { openPlayground, widget } from './support/playground';

test.beforeEach(async ({ page }) => {
  await openPlayground(page);
});

test('toggle starts off', async ({ page }) => {
  const toggle = widget(page, 'toggle');
  await expect(toggle.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
  await expect(toggle.getByTestId('toggle-switch')).toHaveAttribute('aria-checked', 'false');
  await expect(toggle.getByTestId('toggle-status')).toHaveText('Off');
});

test('click turns toggle on', async ({ page }) => {
  const toggle = widget(page, 'toggle');
  await toggle.getByTestId('toggle-switch').click();
  await expect(toggle.getByTestId('toggle-switch')).toHaveAttribute('aria-checked', 'true');
  await expect(toggle.getByTestId('toggle-status')).toHaveText('On');
});

test('second click turns toggle off again', async ({ page }) => {
  const toggle = widget(page, 'toggle');
  await toggle.getByTestId('toggle-switch').click();
  await toggle.getByTestId('toggle-switch').click();
  await expect(toggle.getByTestId('toggle-switch')).toHaveAttribute('aria-checked', 'false');
  await expect(toggle.getByTestId('toggle-status')).toHaveText('Off');
});

test('Space key toggles the switch when focused', async ({ page }) => {
  const toggle = widget(page, 'toggle');
  await toggle.getByTestId('toggle-switch').focus();
  await page.keyboard.press('Space');
  await expect(toggle.getByTestId('toggle-switch')).toHaveAttribute('aria-checked', 'true');
  await expect(toggle.getByTestId('toggle-status')).toHaveText('On');
  await page.keyboard.press('Space');
  await expect(toggle.getByTestId('toggle-switch')).toHaveAttribute('aria-checked', 'false');
  await expect(toggle.getByTestId('toggle-status')).toHaveText('Off');
});
