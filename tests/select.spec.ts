import { expect, test } from '@playwright/test';
import { openPlayground, widget } from './support/playground';

test.beforeEach(async ({ page }) => {
  await openPlayground(page);
});

test('select starts on the placeholder', async ({ page }) => {
  const select = widget(page, 'select');
  await expect(select.getByRole('combobox')).toHaveCount(1);
  await expect(select.getByTestId('select-fruit')).toHaveValue('');
  await expect(select.getByTestId('select-result')).toHaveText('Selected: none');
  const optionValues = await select
    .getByTestId('select-fruit')
    .locator('option')
    .evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value));
  expect(optionValues).toEqual(['', 'apple', 'banana', 'cherry']);
});

test('choosing a fruit updates the result', async ({ page }) => {
  const select = widget(page, 'select');
  await select.getByTestId('select-fruit').selectOption('banana');
  await expect(select.getByTestId('select-fruit')).toHaveValue('banana');
  await expect(select.getByTestId('select-result')).toHaveText('Selected: banana');
  await select.getByTestId('select-fruit').selectOption('cherry');
  await expect(select.getByTestId('select-result')).toHaveText('Selected: cherry');
});

test('returning to the placeholder resets the result', async ({ page }) => {
  const select = widget(page, 'select');
  await select.getByTestId('select-fruit').selectOption('apple');
  await expect(select.getByTestId('select-result')).toHaveText('Selected: apple');
  await select.getByTestId('select-fruit').selectOption('');
  await expect(select.getByTestId('select-fruit')).toHaveValue('');
  await expect(select.getByTestId('select-result')).toHaveText('Selected: none');
});
