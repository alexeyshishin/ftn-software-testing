import { expect, test } from './support/fixtures';

test.beforeEach(async ({ playground }) => {
  await playground.open();
});

test('radio group starts with no selection', { tag: ['@REQ-RADIO-01'] }, async ({ playground }) => {
  const { radio } = playground;
  await expect(radio.result).toHaveText('Size: none');
  await expect(radio.radios).toHaveCount(3);
  await expect(radio.checkedRadios).toHaveCount(0);
});

test('choosing medium updates the result', { tag: ['@REQ-RADIO-02'] }, async ({ playground }) => {
  const { radio } = playground;
  await radio.choose('medium');
  await expect(radio.size('medium')).toBeChecked();
  await expect(radio.result).toHaveText('Size: medium');
});

test('choosing another size unchecks the previous one', { tag: ['@REQ-RADIO-02', '@REQ-RADIO-03'] }, async ({ playground }) => {
  const { radio } = playground;
  await radio.choose('medium');
  await radio.choose('large');
  await expect(radio.size('large')).toBeChecked();
  await expect(radio.size('medium')).not.toBeChecked();
  await expect(radio.size('small')).not.toBeChecked();
  await expect(radio.checkedRadios).toHaveCount(1);
  await expect(radio.result).toHaveText('Size: large');
});

test('all radios share one name so only one can be selected', { tag: ['@REQ-RADIO-03'] }, async ({ playground }) => {
  const names = await playground.radio.radios.evaluateAll((inputs) =>
    inputs.map((input) => (input as HTMLInputElement).name),
  );
  expect(names).toHaveLength(3);
  expect(names[0]).not.toBe('');
  expect(new Set(names).size).toBe(1);
});
