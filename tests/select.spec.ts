import { expect, test } from './support/fixtures';

test.beforeEach(async ({ playground }) => {
  await playground.open();
});

test('select starts on the placeholder', { tag: ['@REQ-SELECT-01'] }, async ({ playground }) => {
  const { select } = playground;
  await expect(select.combobox).toHaveCount(1);
  await expect(select.fruit).toHaveValue('');
  await expect(select.result).toHaveText('Selected: none');
  const optionValues = await select.options.evaluateAll((options) =>
    options.map((option) => (option as HTMLOptionElement).value),
  );
  expect(optionValues).toEqual(['', 'apple', 'banana', 'cherry']);
});

test('choosing a fruit updates the result', { tag: ['@REQ-SELECT-02'] }, async ({ playground }) => {
  const { select } = playground;
  await select.choose('banana');
  await expect(select.fruit).toHaveValue('banana');
  await expect(select.result).toHaveText('Selected: banana');
  await select.choose('cherry');
  await expect(select.result).toHaveText('Selected: cherry');
});

test('returning to the placeholder resets the result', { tag: ['@REQ-SELECT-02'] }, async ({ playground }) => {
  const { select } = playground;
  await select.choose('apple');
  await expect(select.result).toHaveText('Selected: apple');
  await select.choose('');
  await expect(select.fruit).toHaveValue('');
  await expect(select.result).toHaveText('Selected: none');
});
