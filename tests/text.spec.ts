import { expect, test } from '@playwright/test';
import { openPlayground, widget } from './support/playground';

test.beforeEach(async ({ page }) => {
  await openPlayground(page);
});

test('text field starts empty with clear disabled', async ({ page }) => {
  const text = widget(page, 'text');
  await expect(text.getByTestId('text-input')).toHaveValue('');
  await expect(text.getByTestId('text-input')).toHaveAttribute('maxlength', '20');
  await expect(text.getByTestId('text-echo')).toHaveText('(empty)');
  await expect(text.getByTestId('text-count')).toHaveText('0 / 20');
  await expect(text.getByTestId('text-clear')).toBeDisabled();
});

test('typing echoes the value and updates the counter', async ({ page }) => {
  const text = widget(page, 'text');
  await text.getByTestId('text-input').fill('hello');
  await expect(text.getByTestId('text-echo')).toHaveText('hello');
  await expect(text.getByTestId('text-count')).toHaveText('5 / 20');
  await expect(text.getByTestId('text-clear')).toBeEnabled();
});

test('input is limited to 20 characters', async ({ page }) => {
  const text = widget(page, 'text');
  await text.getByTestId('text-input').pressSequentially('abcdefghijklmnopqrstuvwxy');
  await expect(text.getByTestId('text-input')).toHaveValue('abcdefghijklmnopqrst');
  await expect(text.getByTestId('text-echo')).toHaveText('abcdefghijklmnopqrst');
  await expect(text.getByTestId('text-count')).toHaveText('20 / 20');
});

test('clear empties the field and disables itself', async ({ page }) => {
  const text = widget(page, 'text');
  await text.getByTestId('text-input').fill('something');
  await text.getByTestId('text-clear').click();
  await expect(text.getByTestId('text-input')).toHaveValue('');
  await expect(text.getByTestId('text-echo')).toHaveText('(empty)');
  await expect(text.getByTestId('text-count')).toHaveText('0 / 20');
  await expect(text.getByTestId('text-clear')).toBeDisabled();
});

test('deleting all typed characters restores the empty state', async ({ page }) => {
  const text = widget(page, 'text');
  await text.getByTestId('text-input').fill('abc');
  await text.getByTestId('text-input').fill('');
  await expect(text.getByTestId('text-echo')).toHaveText('(empty)');
  await expect(text.getByTestId('text-count')).toHaveText('0 / 20');
  await expect(text.getByTestId('text-clear')).toBeDisabled();
});
