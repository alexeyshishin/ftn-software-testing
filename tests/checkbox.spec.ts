import { CHECKBOX_ITEMS } from './pages/checkbox-widget';
import { expect, test } from './support/fixtures';

test.beforeEach(async ({ playground }) => {
  await playground.open();
});

test('checkbox group starts with nothing selected', { tag: ['@REQ-CHECKBOX-01'] }, async ({ playground }) => {
  const { checkbox } = playground;
  await expect(checkbox.count).toHaveText('0 of 3 selected');
  await expect(checkbox.master).not.toBeChecked();
  await expect(checkbox.master).toHaveJSProperty('indeterminate', false);
  for (const item of CHECKBOX_ITEMS) {
    await expect(checkbox.item(item)).not.toBeChecked();
  }
});

test('selecting one item makes the master checkbox indeterminate', { tag: ['@REQ-CHECKBOX-02', '@REQ-CHECKBOX-03'] }, async ({ playground }) => {
  const { checkbox } = playground;
  await checkbox.checkItem('a');
  await expect(checkbox.count).toHaveText('1 of 3 selected');
  await expect(checkbox.master).toHaveJSProperty('indeterminate', true);
  await expect(checkbox.master).not.toBeChecked();
});

test('checking the master checkbox selects all items', { tag: ['@REQ-CHECKBOX-04'] }, async ({ playground }) => {
  const { checkbox } = playground;
  await checkbox.checkMaster();
  await expect(checkbox.count).toHaveText('3 of 3 selected');
  await expect(checkbox.master).toBeChecked();
  await expect(checkbox.master).toHaveJSProperty('indeterminate', false);
  for (const item of CHECKBOX_ITEMS) {
    await expect(checkbox.item(item)).toBeChecked();
  }
});

test('clicking the indeterminate master checkbox selects all items', { tag: ['@REQ-CHECKBOX-04'] }, async ({ playground }) => {
  const { checkbox } = playground;
  await checkbox.checkItem('a');
  await expect(checkbox.master).toHaveJSProperty('indeterminate', true);
  await checkbox.clickMaster();
  await expect(checkbox.count).toHaveText('3 of 3 selected');
  await expect(checkbox.master).toBeChecked();
  await expect(checkbox.master).toHaveJSProperty('indeterminate', false);
  for (const item of CHECKBOX_ITEMS) {
    await expect(checkbox.item(item)).toBeChecked();
  }
});

test('unchecking the master checkbox clears all items', { tag: ['@REQ-CHECKBOX-04'] }, async ({ playground }) => {
  const { checkbox } = playground;
  await checkbox.checkMaster();
  await checkbox.uncheckMaster();
  await expect(checkbox.count).toHaveText('0 of 3 selected');
  await expect(checkbox.master).not.toBeChecked();
  await expect(checkbox.master).toHaveJSProperty('indeterminate', false);
  for (const item of CHECKBOX_ITEMS) {
    await expect(checkbox.item(item)).not.toBeChecked();
  }
});

test('clearing one item from a full selection returns to indeterminate', { tag: ['@REQ-CHECKBOX-02', '@REQ-CHECKBOX-03'] }, async ({ playground }) => {
  const { checkbox } = playground;
  await checkbox.checkMaster();
  await checkbox.uncheckItem('b');
  await expect(checkbox.count).toHaveText('2 of 3 selected');
  await expect(checkbox.master).toHaveJSProperty('indeterminate', true);
  await expect(checkbox.master).not.toBeChecked();
  await expect(checkbox.item('a')).toBeChecked();
  await expect(checkbox.item('b')).not.toBeChecked();
  await expect(checkbox.item('c')).toBeChecked();
});

test('selecting all three items one by one checks the master checkbox', { tag: ['@REQ-CHECKBOX-02', '@REQ-CHECKBOX-03'] }, async ({ playground }) => {
  const { checkbox } = playground;
  for (const item of CHECKBOX_ITEMS) {
    await checkbox.checkItem(item);
  }
  await expect(checkbox.count).toHaveText('3 of 3 selected');
  await expect(checkbox.master).toBeChecked();
  await expect(checkbox.master).toHaveJSProperty('indeterminate', false);
});
