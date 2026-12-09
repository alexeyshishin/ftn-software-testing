import { expect, test } from '@playwright/test';
import { openPlayground, widget } from './support/playground';

test.beforeEach(async ({ page }) => {
  await openPlayground(page);
});

test('checkbox group starts with nothing selected', async ({ page }) => {
  const checkbox = widget(page, 'checkbox');
  await expect(checkbox.getByTestId('checkbox-count')).toHaveText('0 of 3 selected');
  await expect(checkbox.getByTestId('checkbox-all')).not.toBeChecked();
  await expect(checkbox.getByTestId('checkbox-all')).toHaveJSProperty('indeterminate', false);
  for (const item of ['a', 'b', 'c']) {
    await expect(checkbox.getByTestId(`checkbox-item-${item}`)).not.toBeChecked();
  }
});

test('selecting one item makes the master checkbox indeterminate', async ({ page }) => {
  const checkbox = widget(page, 'checkbox');
  await checkbox.getByTestId('checkbox-item-a').check();
  await expect(checkbox.getByTestId('checkbox-count')).toHaveText('1 of 3 selected');
  await expect(checkbox.getByTestId('checkbox-all')).toHaveJSProperty('indeterminate', true);
  await expect(checkbox.getByTestId('checkbox-all')).not.toBeChecked();
});

test('checking the master checkbox selects all items', async ({ page }) => {
  const checkbox = widget(page, 'checkbox');
  await checkbox.getByTestId('checkbox-all').check();
  await expect(checkbox.getByTestId('checkbox-count')).toHaveText('3 of 3 selected');
  await expect(checkbox.getByTestId('checkbox-all')).toBeChecked();
  await expect(checkbox.getByTestId('checkbox-all')).toHaveJSProperty('indeterminate', false);
  for (const item of ['a', 'b', 'c']) {
    await expect(checkbox.getByTestId(`checkbox-item-${item}`)).toBeChecked();
  }
});

test('clicking the indeterminate master checkbox selects all items', async ({ page }) => {
  const checkbox = widget(page, 'checkbox');
  await checkbox.getByTestId('checkbox-item-a').check();
  await expect(checkbox.getByTestId('checkbox-all')).toHaveJSProperty('indeterminate', true);
  await checkbox.getByTestId('checkbox-all').click();
  await expect(checkbox.getByTestId('checkbox-count')).toHaveText('3 of 3 selected');
  await expect(checkbox.getByTestId('checkbox-all')).toBeChecked();
  await expect(checkbox.getByTestId('checkbox-all')).toHaveJSProperty('indeterminate', false);
  for (const item of ['a', 'b', 'c']) {
    await expect(checkbox.getByTestId(`checkbox-item-${item}`)).toBeChecked();
  }
});

test('unchecking the master checkbox clears all items', async ({ page }) => {
  const checkbox = widget(page, 'checkbox');
  await checkbox.getByTestId('checkbox-all').check();
  await checkbox.getByTestId('checkbox-all').uncheck();
  await expect(checkbox.getByTestId('checkbox-count')).toHaveText('0 of 3 selected');
  await expect(checkbox.getByTestId('checkbox-all')).not.toBeChecked();
  await expect(checkbox.getByTestId('checkbox-all')).toHaveJSProperty('indeterminate', false);
  for (const item of ['a', 'b', 'c']) {
    await expect(checkbox.getByTestId(`checkbox-item-${item}`)).not.toBeChecked();
  }
});

test('clearing one item from a full selection returns to indeterminate', async ({ page }) => {
  const checkbox = widget(page, 'checkbox');
  await checkbox.getByTestId('checkbox-all').check();
  await checkbox.getByTestId('checkbox-item-b').uncheck();
  await expect(checkbox.getByTestId('checkbox-count')).toHaveText('2 of 3 selected');
  await expect(checkbox.getByTestId('checkbox-all')).toHaveJSProperty('indeterminate', true);
  await expect(checkbox.getByTestId('checkbox-all')).not.toBeChecked();
  await expect(checkbox.getByTestId('checkbox-item-a')).toBeChecked();
  await expect(checkbox.getByTestId('checkbox-item-b')).not.toBeChecked();
  await expect(checkbox.getByTestId('checkbox-item-c')).toBeChecked();
});

test('selecting all three items one by one checks the master checkbox', async ({ page }) => {
  const checkbox = widget(page, 'checkbox');
  for (const item of ['a', 'b', 'c']) {
    await checkbox.getByTestId(`checkbox-item-${item}`).check();
  }
  await expect(checkbox.getByTestId('checkbox-count')).toHaveText('3 of 3 selected');
  await expect(checkbox.getByTestId('checkbox-all')).toBeChecked();
  await expect(checkbox.getByTestId('checkbox-all')).toHaveJSProperty('indeterminate', false);
});
