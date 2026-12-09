import { expect, test } from '@playwright/test';
import { openPlayground, widget } from './support/playground';

test.beforeEach(async ({ page }) => {
  await openPlayground(page);
});

test('radio group starts with no selection', async ({ page }) => {
  const radio = widget(page, 'radio');
  await expect(radio.getByTestId('radio-result')).toHaveText('Size: none');
  await expect(radio.getByRole('radio')).toHaveCount(3);
  await expect(radio.getByRole('radio', { checked: true })).toHaveCount(0);
});

test('choosing medium updates the result', async ({ page }) => {
  const radio = widget(page, 'radio');
  await radio.getByTestId('radio-size-medium').check();
  await expect(radio.getByTestId('radio-size-medium')).toBeChecked();
  await expect(radio.getByTestId('radio-result')).toHaveText('Size: medium');
});

test('choosing another size unchecks the previous one', async ({ page }) => {
  const radio = widget(page, 'radio');
  await radio.getByTestId('radio-size-medium').check();
  await radio.getByTestId('radio-size-large').check();
  await expect(radio.getByTestId('radio-size-large')).toBeChecked();
  await expect(radio.getByTestId('radio-size-medium')).not.toBeChecked();
  await expect(radio.getByTestId('radio-size-small')).not.toBeChecked();
  await expect(radio.getByRole('radio', { checked: true })).toHaveCount(1);
  await expect(radio.getByTestId('radio-result')).toHaveText('Size: large');
});

test('all radios share one name so only one can be selected', async ({ page }) => {
  const radio = widget(page, 'radio');
  const names = await radio.getByRole('radio').evaluateAll((inputs) =>
    inputs.map((input) => (input as HTMLInputElement).name),
  );
  expect(names).toHaveLength(3);
  expect(names[0]).not.toBe('');
  expect(new Set(names).size).toBe(1);
});
